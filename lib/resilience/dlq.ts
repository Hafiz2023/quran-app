import { JsonRepository } from '@/lib/repositories/jsonRepository';

export type DlqTemplateType = 'tutor_invite' | 'lead_confirmation';
export type DlqStatus = 'Failed' | 'Retrying' | 'Resolved';

export interface EmailDlqRecord {
    id: string;
    provider: 'brevo';
    recipientEmail: string;
    recipientName: string;
    templateType: DlqTemplateType;
    subject: string;
    htmlContent: string;
    idempotencyKey: string;
    attemptCount: number;
    lastError: string;
    status: DlqStatus;
    nextRetryAt: string;
    resolvedAt?: string;
    createdAt: string;
}

const dlqRepo = new JsonRepository<EmailDlqRecord>('email_dlq.json');

export async function listEmailDlq(): Promise<EmailDlqRecord[]> {
    return dlqRepo.readAll();
}

export async function enqueueEmailDlq(
    input: Omit<EmailDlqRecord, 'id' | 'provider' | 'createdAt' | 'nextRetryAt' | 'status'>
): Promise<EmailDlqRecord> {
    const items = await dlqRepo.readAll();
    const existingIndex = items.findIndex((item) => item.idempotencyKey === input.idempotencyKey);

    const record: EmailDlqRecord = {
        ...input,
        id: existingIndex >= 0 ? items[existingIndex].id : `dlq_${Date.now()}`,
        provider: 'brevo',
        status: 'Failed',
        nextRetryAt: new Date(Date.now() + 5 * 60_000).toISOString(),
        createdAt: existingIndex >= 0 ? items[existingIndex].createdAt : new Date().toISOString(),
    };

    if (existingIndex >= 0) {
        items[existingIndex] = record;
        await dlqRepo.writeAll(items);
    } else {
        await dlqRepo.writeAll([record, ...items]);
    }
    return record;
}

export async function markDlqResolved(id: string): Promise<EmailDlqRecord | null> {
    const items = await dlqRepo.readAll();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;

    items[index] = {
        ...items[index],
        status: 'Resolved',
        resolvedAt: new Date().toISOString(),
    };
    await dlqRepo.writeAll(items);
    return items[index];
}

export async function updateDlqFailure(id: string, errorMessage: string): Promise<EmailDlqRecord | null> {
    const items = await dlqRepo.readAll();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;

    const attempts = items[index].attemptCount + 1;
    items[index] = {
        ...items[index],
        attemptCount: attempts,
        lastError: errorMessage,
        status: 'Failed',
        nextRetryAt: new Date(Date.now() + Math.min(60, 5 * 2 ** attempts) * 60_000).toISOString(),
    };
    await dlqRepo.writeAll(items);
    return items[index];
}
