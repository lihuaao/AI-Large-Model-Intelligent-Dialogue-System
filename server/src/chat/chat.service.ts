import { Injectable, NotFoundException } from '@nestjs/common'
import { Response } from 'express'

// 消息实体类型
export interface Message {
  id: string
  role: string
  content: string
  status: string
  timestamp: number
  tokens?: number
  feedback?: string | null
  references?: any[]
}

// 会话实体类型
export interface Conversation {
  id: string
  title: string
  groupId?: string
  messages: Message[]
  model: string
  createdAt: number
  updatedAt: number
  pinned?: boolean
}

// 分组实体类型
export interface Group {
  id: string
  name: string
  icon?: string
}

// 系统提示词实体类型
export interface SystemPrompt {
  id: string
  name: string
  content: string
  category?: string
  builtin?: boolean
}

@Injectable()
export class ChatService {
  private conversations: Conversation[] = []
  private groups: Group[] = [
    { id: '1', name: '通用问答', icon: 'message' },
    { id: '2', name: '代码助手', icon: 'code' },
    { id: '3', name: '知识库问答', icon: 'book' },
  ]
  private prompts: SystemPrompt[] = [
    { id: '1', name: '代码工程师', content: '你是一位资深软件工程师，擅长编写高质量的代码。请提供清晰、可运行的代码示例。', category: '开发', builtin: true },
    { id: '2', name: '数据分析师', content: '你是一位专业数据分析师，擅长数据处理、统计分析和可视化建议。', category: '数据', builtin: true },
    { id: '3', name: '文案写作', content: '你是一位专业文案写手，擅长创作吸引人的营销文案、品牌故事和社交媒体内容。', category: '写作', builtin: true },
  ]
  private favorites: Set<string> = new Set()
  private counter = 0

  private readonly API_BASE = process.env.MODEL_API_BASE || 'https://api.deepseek.com'
  private readonly API_KEY = process.env.MODEL_API_KEY || ''

  private generateId(): string {
    return String(++this.counter)
  }

  async findAll(): Promise<Conversation[]> {
    return this.conversations.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updatedAt - a.updatedAt)
  }

  async findOne(id: string): Promise<Conversation> {
    const conv = this.conversations.find((c) => c.id === id)
    if (!conv) throw new NotFoundException('会话不存在')
    return conv
  }

  async create(body: { title?: string; model?: string; groupId?: string }): Promise<Conversation> {
    const conv: Conversation = {
      id: this.generateId(),
      title: body.title || '新对话',
      model: body.model || 'deepseek-chat',
      groupId: body.groupId,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    this.conversations.push(conv)
    return conv
  }

  async update(id: string, body: Partial<Conversation>): Promise<Conversation> {
    const conv = await this.findOne(id)
    Object.assign(conv, body)
    conv.updatedAt = Date.now()
    return conv
  }

  async remove(id: string): Promise<void> {
    const idx = this.conversations.findIndex((c) => c.id === id)
    if (idx !== -1) this.conversations.splice(idx, 1)
  }

  async streamChat(body: { model: string; messages: { role: string; content: string }[]; temperature?: number; max_tokens?: number }, res: Response) {
    const modelApiUrl = `${this.API_BASE}/chat/completions`

    const response = await fetch(modelApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.API_KEY}`,
      },
      body: JSON.stringify({
        model: body.model || 'deepseek-chat',
        messages: body.messages,
        stream: true,
        temperature: body.temperature ?? 0.7,
        max_tokens: body.max_tokens ?? 4096,
      }),
    })

    if (!response.ok) {
      const err = await response.json().catch(() => ({}))
      throw new Error(err?.error?.message || `模型 API 错误: ${response.status}`)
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

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || !trimmed.startsWith('data: ')) continue
          const data = trimmed.slice(6)
          if (data === '[DONE]') {
            res.write('data: [DONE]\n\n')
            res.end()
            return
          }
          res.write(`data: ${data}\n\n`)
        }
      }
      res.write('data: [DONE]\n\n')
      res.end()
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        res.write(`data: ${JSON.stringify({ error: { message: err.message } })}\n\n`)
        res.write('data: [DONE]\n\n')
        res.end()
      }
    }
  }

  async chat(body: { model: string; messages: { role: string; content: string }[]; temperature?: number; max_tokens?: number }) {
    const modelApiUrl = `${this.API_BASE}/chat/completions`
    const response = await fetch(modelApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.API_KEY}`,
      },
      body: JSON.stringify({
        model: body.model || 'deepseek-chat',
        messages: body.messages,
        stream: false,
        temperature: body.temperature ?? 0.7,
        max_tokens: body.max_tokens ?? 4096,
      }),
    })
    return response.json()
  }

  async clearMessages(id: string): Promise<void> {
    const conv = await this.findOne(id)
    conv.messages = []
  }

  async exportConversation(id: string, format: string): Promise<string> {
    const conv = await this.findOne(id)
    const lines = conv.messages.map((m) => `## ${m.role === 'user' ? '用户' : 'AI'}\n\n${m.content}`)
    return `# ${conv.title}\n\n${lines.join('\n\n---\n\n')}`
  }

  async getGroups(): Promise<Group[]> {
    return this.groups
  }

  async createGroup(body: { name: string; icon?: string }): Promise<Group> {
    const group: Group = { id: this.generateId(), name: body.name, icon: body.icon }
    this.groups.push(group)
    return group
  }

  async deleteGroup(id: string): Promise<void> {
    this.groups = this.groups.filter((g) => g.id !== id)
  }

  async getModels() {
    return [
      { provider: 'deepseek', model: 'deepseek-chat', label: 'DeepSeek Chat', temperature: 0.7, maxTokens: 4096, topP: 0.9, presencePenalty: 0, frequencyPenalty: 0 },
      { provider: 'deepseek', model: 'deepseek-reasoner', label: 'DeepSeek Reasoner', temperature: 0.7, maxTokens: 4096, topP: 0.9, presencePenalty: 0, frequencyPenalty: 0 },
      { provider: 'qwen', model: 'qwen-max', label: '通义千问 Max', temperature: 0.7, maxTokens: 4096, topP: 0.9, presencePenalty: 0, frequencyPenalty: 0 },
      { provider: 'ollama', model: 'ollama/llama3', label: 'Ollama Llama3', temperature: 0.7, maxTokens: 4096, topP: 0.9, presencePenalty: 0, frequencyPenalty: 0 },
    ]
  }

  async getSystemPrompts(): Promise<SystemPrompt[]> {
    return this.prompts
  }

  async saveSystemPrompt(body: { name: string; content: string; category?: string }): Promise<SystemPrompt> {
    const prompt: SystemPrompt = { id: this.generateId(), ...body }
    this.prompts.push(prompt)
    return prompt
  }

  async deleteSystemPrompt(id: string): Promise<void> {
    this.prompts = this.prompts.filter((p) => p.id !== id)
  }

  async feedback(id: string, feedback: 'like' | 'dislike'): Promise<void> {
    for (const conv of this.conversations) {
      const msg = conv.messages.find((m) => m.id === id)
      if (msg) { msg.feedback = msg.feedback === feedback ? null : feedback; return }
    }
  }

  async toggleFavorite(id: string): Promise<boolean> {
    if (this.favorites.has(id)) {
      this.favorites.delete(id)
      return false
    }
    this.favorites.add(id)
    return true
  }
}
