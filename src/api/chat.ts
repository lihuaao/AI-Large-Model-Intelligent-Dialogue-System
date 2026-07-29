import type {
  Conversation,
  ConversationGroup,
  ChatCompletionChunk,
  ModelConfig,
  SystemPrompt,
  Message,
} from '@/types/chat'

const MODEL_API_MAP: Record<string, { endpoint: string; keyEnv: string }> = {
  sensenova: { endpoint: '/sense/chat/completions', keyEnv: 'VITE_SENSENOVA_KEY' },
  openmodel: { endpoint: '/openmodel/responses', keyEnv: 'VITE_OPENMODEL_KEY' },
}

function parseModelId(modelId: string): { provider: string; model: string } {
  const idx = modelId.indexOf(':')
  if (idx === -1) return { provider: 'openmodel', model: modelId }
  return { provider: modelId.slice(0, idx), model: modelId.slice(idx + 1) }
}

export async function* streamChat(
  messages: { role: string; content: string }[],
  signal: AbortSignal,
  options?: { model?: string; temperature?: number; max_tokens?: number },
): AsyncGenerator<ChatCompletionChunk> {
  const { provider, model } = parseModelId(options?.model || 'deepseek-v4-flash')
  const apiConfig = MODEL_API_MAP[provider] || MODEL_API_MAP.openmodel
  const API_KEY = import.meta.env[apiConfig.keyEnv] || ''

  const isResponsesApi = provider === 'openmodel'
  const body = isResponsesApi
    ? { model, input: messages, stream: true, temperature: options?.temperature ?? 0.7, max_output_tokens: options?.max_tokens ?? 4096 }
    : { model, messages, stream: true, temperature: options?.temperature ?? 0.7, max_tokens: options?.max_tokens ?? 4096 }

  const response = await fetch(apiConfig.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify(body),
    signal,
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `HTTP ${response.status}`)
  }

  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      if (isResponsesApi) {
        let currentEvent = ''
        for (const line of lines) {
          const t = line.trim()
          if (t.startsWith('event: ')) { currentEvent = t.slice(7); continue }
          if (t.startsWith('data: ')) {
            const data = t.slice(6)
            if (currentEvent === 'response.output_text.delta') {
              const d = JSON.parse(data)
              yield { id: '', choices: [{ index: 0, delta: { content: d.delta }, finish_reason: null }] }
            }
            if (currentEvent === 'response.done') return
          }
        }
      } else {
        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || !trimmed.startsWith('data: ')) continue
          const data = trimmed.slice(6)
          if (data === '[DONE]') return
          yield JSON.parse(data)
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

export async function fetchConversations(): Promise<Conversation[]> {
  const stored = localStorage.getItem('conversations')
  return stored ? JSON.parse(stored) : []
}

export async function createConversation(data: Partial<Conversation>): Promise<Conversation> {
  return {
    id: crypto.randomUUID(),
    title: '新对话',
    messages: [],
    model: 'openmodel:deepseek-v4-flash',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...data,
  }
}

export async function updateConversation(id: string, data: Partial<Conversation>): Promise<void> {
  const stored = await fetchConversations()
  const idx = stored.findIndex((c) => c.id === id)
  if (idx !== -1) {
    stored[idx] = { ...stored[idx], ...data }
    localStorage.setItem('conversations', JSON.stringify(stored))
  }
}

export async function deleteConversation(id: string): Promise<void> {
  const stored = await fetchConversations()
  localStorage.setItem('conversations', JSON.stringify(stored.filter((c) => c.id !== id)))
}

export async function fetchGroups(): Promise<ConversationGroup[]> {
  return [
    { id: '1', name: '通用问答' },
    { id: '2', name: '代码助手' },
    { id: '3', name: '知识库问答' },
  ]
}

export async function fetchModels(): Promise<ModelConfig[]> {
  return [
    { provider: 'sensenova', model: 'sensenova:deepseek-v4-flash', label: 'SenseNova DeepSeek V4 Flash', temperature: 0.7, maxTokens: 4096, topP: 0.9, presencePenalty: 0, frequencyPenalty: 0 },
    { provider: 'openmodel', model: 'openmodel:deepseek-v4-flash', label: 'OpenModel DeepSeek V4 Flash', temperature: 0.7, maxTokens: 4096, topP: 0.9, presencePenalty: 0, frequencyPenalty: 0 },
  ]
}

export async function fetchSystemPrompts(): Promise<SystemPrompt[]> {
  const stored = localStorage.getItem('systemPrompts')
  if (stored) return JSON.parse(stored)
  const defaults: SystemPrompt[] = [
    { id: '1', name: '代码工程师', content: '你是一位资深软件工程师，擅长编写高质量的代码。请提供清晰、可运行的代码示例。', category: '开发', builtin: true },
    { id: '2', name: '数据分析师', content: '你是一位专业数据分析师，擅长数据处理、统计分析和可视化建议。', category: '数据', builtin: true },
    { id: '3', name: '文案写作', content: '你是一位专业文案写手，擅长创作吸引人的营销文案。', category: '写作', builtin: true },
  ]
  localStorage.setItem('systemPrompts', JSON.stringify(defaults))
  return defaults
}

export async function saveSystemPrompt(data: Partial<SystemPrompt>): Promise<SystemPrompt> {
  const prompts = await fetchSystemPrompts()
  const prompt: SystemPrompt = { id: crypto.randomUUID(), name: '', content: '', ...data }
  prompts.push(prompt)
  localStorage.setItem('systemPrompts', JSON.stringify(prompts))
  return prompt
}

export async function deleteSystemPrompt(id: string): Promise<void> {
  const prompts = await fetchSystemPrompts()
  localStorage.setItem('systemPrompts', JSON.stringify(prompts.filter((p) => p.id !== id)))
}

export async function sendFeedback(_messageId: string, _feedback: 'like' | 'dislike'): Promise<void> {}

export async function exportConversation(id: string, format: string): Promise<Blob> {
  const convs = await fetchConversations()
  const conv = convs.find((c) => c.id === id)
  const content = conv?.messages.map((m) => `## ${m.role === 'user' ? '用户' : 'AI'}\n\n${m.content}`).join('\n\n---\n\n') || ''
  return new Blob([`# ${conv?.title || '对话'}\n\n${content}`], { type: 'text/markdown' })
}
