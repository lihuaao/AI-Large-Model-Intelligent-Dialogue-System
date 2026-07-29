import { get, post, del as delReq, API_BASE } from './request'
import type {
  Conversation,
  ConversationGroup,
  Message,
  ChatCompletionChunk,
  ModelConfig,
  SystemPrompt,
} from '@/types/chat'
import { withRetry } from '@/utils/retry'

export class ChatAPIError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ChatAPIError'
  }
}

export async function fetchConversations(): Promise<Conversation[]> {
  return get('/conversations')
}

export async function fetchConversation(id: string): Promise<Conversation> {
  return get(`/conversations/${id}`)
}

export async function createConversation(data: Partial<Conversation>): Promise<Conversation> {
  return post('/conversations', data)
}

export async function updateConversation(id: string, data: Partial<Conversation>): Promise<Conversation> {
  return post(`/conversations/${id}`, data)
}

export async function deleteConversation(id: string): Promise<void> {
  return delReq(`/conversations/${id}`)
}

export async function fetchGroups(): Promise<ConversationGroup[]> {
  return get('/conversations/groups')
}

export async function createGroup(data: Partial<ConversationGroup>): Promise<ConversationGroup> {
  return post('/conversations/groups', data)
}

export async function deleteGroup(id: string): Promise<void> {
  return delReq(`/conversations/groups/${id}`)
}

export async function clearConversationMessages(id: string): Promise<void> {
  return post(`/conversations/${id}/clear`)
}

export async function exportConversation(id: string, format: 'markdown' | 'txt' | 'docx'): Promise<Blob> {
  const response = await fetch(`${API_BASE}/conversations/${id}/export?format=${format}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  })
  return response.blob()
}

export async function fetchModels(): Promise<ModelConfig[]> {
  return get('/models')
}

export async function fetchSystemPrompts(): Promise<SystemPrompt[]> {
  return get('/prompts')
}

export async function saveSystemPrompt(data: Partial<SystemPrompt>): Promise<SystemPrompt> {
  return post('/prompts', data)
}

export async function deleteSystemPrompt(id: string): Promise<void> {
  return delReq(`/prompts/${id}`)
}

export async function sendFeedback(messageId: string, feedback: 'like' | 'dislike'): Promise<void> {
  return post(`/messages/${messageId}/feedback`, { feedback })
}

export async function* streamChat(
  conversationId: string,
  body: { model: string; messages: { role: string; content: string }[]; temperature?: number; max_tokens?: number },
  signal: AbortSignal,
): AsyncGenerator<ChatCompletionChunk> {
  const response = await withRetry(
    async (abortSignal) => {
      const res = await fetch(`${API_BASE}/conversations/${conversationId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ ...body, stream: true }),
        signal: abortSignal,
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.message || `HTTP ${res.status}`)
      }
      return res
    },
    signal,
    { maxRetries: 3, baseDelay: 1000, onRetry: (a) => console.warn(`Retry ${a}`) },
  )

  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''
    for (const line of lines) {
      const t = line.trim()
      if (!t || !t.startsWith('data: ')) continue
      const data = t.slice(6)
      if (data === '[DONE]') return
      yield JSON.parse(data)
    }
  }
}
