export type Role = 'user' | 'assistant' | 'system'
export type MessageStatus = 'sending' | 'streaming' | 'done' | 'error'
export type ModelProvider = 'deepseek' | 'qwen' | 'ollama' | 'openai'
export type ThemeMode = 'light' | 'dark'

export interface Message {
  id: string
  conversationId: string
  role: Role
  content: string
  status: MessageStatus
  timestamp: number
  model?: string
  tokens?: number
  feedback?: 'like' | 'dislike' | null
  attachments?: Attachment[]
  references?: Reference[]
  thinkingLog?: string
}

export interface Conversation {
  id: string
  title: string
  groupId?: string
  messages: Message[]
  model: string
  createdAt: number
  updatedAt: number
  pinned?: boolean
  unread?: boolean
}

export interface ConversationGroup {
  id: string
  name: string
  icon?: string
  sort?: number
}

export interface ChatCompletionRequest {
  model: string
  messages: { role: Role; content: string }[]
  stream?: boolean
  temperature?: number
  max_tokens?: number
  top_p?: number
  presence_penalty?: number
  frequency_penalty?: number
}

export interface ChatCompletionChunk {
  id: string
  choices: {
    index: number
    delta: { role?: Role; content?: string }
    finish_reason: string | null
  }[]
  usage?: { prompt_tokens: number; completion_tokens: number }
}

export interface ModelConfig {
  provider: ModelProvider
  model: string
  label: string
  temperature: number
  maxTokens: number
  topP: number
  presencePenalty: number
  frequencyPenalty: number
}

export interface SystemPrompt {
  id: string
  name: string
  content: string
  builtin?: boolean
  category?: string
  favorite?: boolean
}

export interface Attachment {
  id: string
  type: 'image' | 'file' | 'audio'
  name: string
  url: string
  size?: number
  mime?: string
}

export interface Reference {
  id: string
  documentName: string
  content: string
  score: number
  page?: number
  chunkId?: string
}
