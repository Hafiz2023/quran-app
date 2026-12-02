/**
 * Wrapper around fetch() that enforces a request timeout via AbortController
 * so hung external or internal API calls cannot pile up indefinitely.
 */
export async function fetchWithTimeout(
    input: RequestInfo | URL,
    init: RequestInit & { timeoutMs?: number } = {}
): Promise<Response> {
    const { timeoutMs = 10000, signal: externalSignal, ...rest } = init;
    const controller = new AbortController();

    const timer = setTimeout(() => {
        controller.abort(new Error(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    const onExternalAbort = () => controller.abort(externalSignal?.reason);
    if (externalSignal) {
        if (externalSignal.aborted) {
            clearTimeout(timer);
            controller.abort(externalSignal.reason);
        } else {
            externalSignal.addEventListener('abort', onExternalAbort, { once: true });
        }
    }

    try {
        return await fetch(input, {
            ...rest,
            signal: controller.signal,
        });
    } finally {
        clearTimeout(timer);
        externalSignal?.removeEventListener('abort', onExternalAbort);
    }
}
