import { withRetry } from '@/utils/retry'
import type { ChatCompletionRequest, ChatCompletionChunk } from '@/types/chat'
import { message } from 'ant-design-vue'

export class ChatAPIError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message)
    this.name = 'ChatAPIError'
  }
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'
const API_KEY = import.meta.env.VITE_API_KEY || ''

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  }
  if (API_KEY) {
    headers['Authorization'] = `Bearer ${API_KEY}`
  }
  return headers
}

export async function* streamChat(
  request: ChatCompletionRequest,
  signal: AbortSignal,
): AsyncGenerator<ChatCompletionChunk, void, unknown> {
  const requestFn = async (abortSignal: AbortSignal): Promise<Response> => {
    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ ...request, stream: true }),
      signal: abortSignal,
    })

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}))
      throw new ChatAPIError(
        errorBody?.error?.message || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorBody?.error?.code,
      )
    }

    return response
  }

  const response = await withRetry(requestFn, signal, {
    maxRetries: 3,
    baseDelay: 1000,
    onRetry: (attempt, err) => {
      console.warn(`[ChatAPI] Retry attempt ${attempt} after error:`, err.message)
    },
  })

  const reader = response.body?.getReader()
  if (!reader) throw new ChatAPIError('Response body is not readable', 500)

  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue

        const data = trimmed.slice(6)
        if (data === '[DONE]') return

        try {
          const chunk: ChatCompletionChunk = JSON.parse(data)
          yield chunk
        } catch {
          console.warn('[ChatAPI] Failed to parse chunk:', data)
        }
      }
    }
  } catch (err: any) {
    if (err.name === 'AbortError') {
      message.warning('请求已中断')
      return
    }
    throw err
  } finally {
    reader.releaseLock()
  }
}
