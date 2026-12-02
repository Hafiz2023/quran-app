import { ServiceUnavailableError } from '@/lib/errors';

export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

interface CircuitBreakerOptions {
    failureThreshold: number;
    resetTimeoutMs: number;
}

/**
 * Lightweight per-service circuit breaker to fail fast when an external API degrades.
 */
export class CircuitBreaker {
    private state: CircuitState = 'CLOSED';
    private failureCount = 0;
    private openedAt = 0;
    private readonly failureThreshold: number;
    private readonly resetTimeoutMs: number;

    constructor(
        public readonly name: string,
        options: Partial<CircuitBreakerOptions> = {}
    ) {
        this.failureThreshold = options.failureThreshold ?? 3;
        this.resetTimeoutMs = options.resetTimeoutMs ?? 30_000;
    }

    getState(): CircuitState {
        if (this.state === 'OPEN' && Date.now() - this.openedAt >= this.resetTimeoutMs) {
            this.state = 'HALF_OPEN';
        }
        return this.state;
    }

    async execute<T>(operation: () => Promise<T>): Promise<T> {
        const current = this.getState();
        if (current === 'OPEN') {
            throw new ServiceUnavailableError(
                `Circuit breaker "${this.name}" is OPEN; skipping upstream call.`
            );
        }

        try {
            const result = await operation();
            this.recordSuccess();
            return result;
        } catch (error) {
            this.recordFailure();
            throw error;
        }
    }

    private recordSuccess(): void {
        this.failureCount = 0;
        this.state = 'CLOSED';
    }

    private recordFailure(): void {
        this.failureCount += 1;
        if (this.state === 'HALF_OPEN' || this.failureCount >= this.failureThreshold) {
            this.state = 'OPEN';
            this.openedAt = Date.now();
        }
    }
}
