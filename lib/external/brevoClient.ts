import { fetchWithTimeout } from '@/lib/http/fetchWithTimeout';
import { CircuitBreaker } from '@/lib/resilience/circuitBreaker';
import { enqueueEmailDlq, type DlqTemplateType } from '@/lib/resilience/dlq';
import { withExponentialBackoff } from '@/lib/resilience/retry';

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';
const brevoCircuit = new CircuitBreaker('brevo-transactional', {
    failureThreshold: 3,
    resetTimeoutMs: 30_000,
});

class NonRetryableEmailError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'NonRetryableEmailError';
    }
}

export interface SendBrevoEmailInput {
    toEmail: string;
    toName: string;
    subject: string;
    htmlContent: string;
    templateType: DlqTemplateType;
    idempotencyKey: string;
}

export interface BrevoDispatchResult {
    delivered: boolean;
    mode: 'brevo_api' | 'queued_dlq' | 'local_sandbox';
    messageId?: string;
    dlqId?: string;
    detail: string;
}

/**
 * Dispatches transactional emails via Brevo with explicit timeout, circuit breaker,
 * exponential backoff + jitter, and Dead Letter Queue fallback for eventual consistency.
 */
export async function sendBrevoEmail(input: SendBrevoEmailInput): Promise<BrevoDispatchResult> {
    const apiKey = process.env.BREVO_API_KEY?.trim();
    const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'no-reply@qutor.com';
    const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'Qutor Academy';

    if (!apiKey) {
        return {
            delivered: false,
            mode: 'local_sandbox',
            detail: 'BREVO_API_KEY is not configured; invite saved locally without external email dispatch.',
        };
    }

    let attemptsUsed = 0;

    try {
        const messageId = await brevoCircuit.execute(() =>
            withExponentialBackoff(
                async (attempt) => {
                    attemptsUsed = attempt;
                    const response = await fetchWithTimeout(BREVO_ENDPOINT, {
                        method: 'POST',
                        timeoutMs: 8000,
                        headers: {
                            accept: 'application/json',
                            'content-type': 'application/json',
                            'api-key': apiKey,
                            'Idempotency-Key': input.idempotencyKey,
                        },
                        body: JSON.stringify({
                            sender: { email: senderEmail, name: senderName },
                            to: [{ email: input.toEmail, name: input.toName }],
                            subject: input.subject,
                            htmlContent: input.htmlContent,
                        }),
                    });

                    if (response.status >= 400 && response.status < 500 && response.status !== 429) {
                        throw new NonRetryableEmailError(`Brevo rejected request (${response.status}).`);
                    }

                    if (!response.ok) {
                        throw new Error(`Brevo transient error (${response.status}).`);
                    }

                    const data = (await response.json().catch(() => ({}))) as { messageId?: string };
                    return data.messageId ?? `brevo_${Date.now()}`;
                },
                {
                    maxAttempts: 3,
                    baseDelayMs: 300,
                    maxDelayMs: 3000,
                    shouldRetry: (err) => !(err instanceof NonRetryableEmailError),
                }
            )
        );

        return {
            delivered: true,
            mode: 'brevo_api',
            messageId,
            detail: 'Invitation email delivered via Brevo.',
        };
    } catch (error) {
        const safeError = error instanceof Error ? error.message : 'Brevo delivery failed';
        console.error('[Brevo Dispatch Failed -> DLQ]', safeError);

        const dlqRecord = await enqueueEmailDlq({
            recipientEmail: input.toEmail,
            recipientName: input.toName,
            templateType: input.templateType,
            subject: input.subject,
            htmlContent: input.htmlContent,
            idempotencyKey: input.idempotencyKey,
            attemptCount: Math.max(attemptsUsed, 1),
            lastError: safeError,
        });

        return {
            delivered: false,
            mode: 'queued_dlq',
            dlqId: dlqRecord.id,
            detail: 'Brevo is unavailable right now; email queued in DLQ for automatic retry.',
        };
    }
}
