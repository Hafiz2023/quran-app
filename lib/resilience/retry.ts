export interface RetryOptions {
    maxAttempts?: number;
    baseDelayMs?: number;
    maxDelayMs?: number;
    shouldRetry?: (error: unknown) => boolean;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Exponential backoff with full jitter to avoid thundering-herd retries.
 */
export async function withExponentialBackoff<T>(
    operation: (attempt: number) => Promise<T>,
    options: RetryOptions = {}
): Promise<T> {
    const maxAttempts = options.maxAttempts ?? 3;
    const baseDelayMs = options.baseDelayMs ?? 250;
    const maxDelayMs = options.maxDelayMs ?? 4000;
    const shouldRetry = options.shouldRetry ?? (() => true);

    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            return await operation(attempt);
        } catch (error) {
            lastError = error;
            if (attempt >= maxAttempts || !shouldRetry(error)) {
                throw error;
            }
            const exponential = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
            const jitteredDelay = Math.floor(Math.random() * exponential);
            await sleep(jitteredDelay);
        }
    }

    throw lastError;
}
