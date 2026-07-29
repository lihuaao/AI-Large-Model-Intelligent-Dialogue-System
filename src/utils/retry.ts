export interface RetryOptions {
  maxRetries?: number
  baseDelay?: number
  maxDelay?: number
  onRetry?: (attempt: number, error: Error) => void
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRetryableError(status: number): boolean {
  return status >= 500 || status === 429
}

export async function withRetry<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  signal: AbortSignal,
  options: RetryOptions = {},
): Promise<T> {
  const { maxRetries = 3, baseDelay = 1000, maxDelay = 10000, onRetry } = options

  let lastError: Error = new Error('Unknown error')

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn(signal)
    } catch (err: any) {
      lastError = err

      if (signal.aborted) throw err

      const status = err?.status ?? err?.response?.status ?? 0

      if (!isRetryableError(status) && attempt < maxRetries) {
        throw err
      }

      if (attempt >= maxRetries) throw err

      const delay = Math.min(baseDelay * Math.pow(2, attempt) + Math.random() * 200, maxDelay)
      onRetry?.(attempt + 1, err)
      await sleep(delay)

      if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
    }
  }

  throw lastError
}
