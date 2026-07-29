import { Injectable } from '@nestjs/common'

@Injectable()
export class AdminService {
  private users = [
    { id: '1', username: 'admin', nickname: '管理员', email: 'admin@example.com', phone: '', avatar: '', role: 'admin', status: 'active', groupId: '', dailyTokenLimit: 1000000, totalTokensUsed: 50000, createdAt: '2026-01-01T00:00:00Z' },
    { id: '2', username: 'user1', nickname: '用户一', email: 'user1@example.com', phone: '', avatar: '', role: 'user', status: 'active', groupId: '', dailyTokenLimit: 100000, totalTokensUsed: 12000, createdAt: '2026-03-15T00:00:00Z' },
  ]
  private groups = [
    { id: '1', name: '开发团队', description: '研发部门', memberCount: 5, permissions: ['knowledge:edit', 'agent:use'] },
    { id: '2', name: '运营团队', description: '运营部门', memberCount: 3, permissions: ['knowledge:read'] },
  ]
  private providers = [
    { id: '1', name: 'DeepSeek 主线路', provider: 'deepseek', baseUrl: 'https://api.deepseek.com', apiKeys: [], models: ['deepseek-chat', 'deepseek-reasoner'], weight: 1, enabled: true },
    { id: '2', name: '通义千问', provider: 'qwen', baseUrl: 'https://dashscope.aliyuncs.com', apiKeys: [], models: ['qwen-max', 'qwen-plus'], weight: 1, enabled: true },
  ]
  private logs = Array.from({ length: 50 }, (_, i) => ({
    id: String(i + 1), userId: String(Math.floor(Math.random() * 2) + 1),
    username: Math.random() > 0.5 ? 'admin' : 'user1',
    action: 'chat.completion', model: ['deepseek-chat', 'qwen-max'][Math.floor(Math.random() * 2)],
    tokens: Math.floor(Math.random() * 2000) + 100, duration: Math.floor(Math.random() * 5000) + 200,
    status: Math.random() > 0.1 ? 'success' : 'error',
    error: Math.random() > 0.9 ? 'Rate limit exceeded' : undefined,
    ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
    timestamp: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
  }))
  private settings = { siteName: 'AI 智能对话系统', logo: '', enableRegister: true, loginMethods: ['password'], jwtExpiresIn: '24h', ipWhitelist: [], vectorDb: 'pgvector', fileStorage: './data/files' }
  private counter = 2

  private generateId() { return String(++this.counter) }

  async getUsers(page: number, pageSize: number, keyword?: string) {
    let list = this.users
    if (keyword) list = list.filter((u) => u.username.includes(keyword) || u.nickname.includes(keyword))
    return { list: list.slice((page - 1) * pageSize, page * pageSize), total: list.length }
  }

  async updateUser(id: string, body: any) {
    const user = this.users.find((u) => u.id === id)
    if (user) Object.assign(user, body)
  }

  async getUserGroups() { return this.groups }

  async createUserGroup(body: any) {
    const group = { id: this.generateId(), ...body, memberCount: 0 }
    this.groups.push(group)
    return group
  }

  async getModelProviders() { return this.providers }

  async saveModelProvider(body: any) {
    const provider = { id: this.generateId(), ...body }
    this.providers.push(provider)
    return provider
  }

  async updateModelProvider(id: string, body: any) {
    const p = this.providers.find((p) => p.id === id)
    if (p) Object.assign(p, body)
  }

  async deleteModelProvider(id: string) { this.providers = this.providers.filter((p) => p.id !== id) }

  async getLogs(page: number, pageSize: number, userId?: string, status?: string) {
    let list = this.logs
    if (userId) list = list.filter((l) => l.userId === userId)
    if (status) list = list.filter((l) => l.status === status)
    list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    return { list: list.slice((page - 1) * pageSize, page * pageSize), total: list.length }
  }

  async getUsageStats(range: string) {
    return Array.from({ length: 7 }, (_, i) => ({
      date: new Date(Date.now() - i * 86400000).toISOString().split('T')[0],
      totalTokens: Math.floor(Math.random() * 100000) + 50000,
      totalCalls: Math.floor(Math.random() * 500) + 100,
      modelBreakdown: [
        { model: 'deepseek-chat', tokens: Math.floor(Math.random() * 50000) + 20000 },
        { model: 'qwen-max', tokens: Math.floor(Math.random() * 30000) + 10000 },
      ],
    }))
  }

  async getSettings() { return this.settings }

  async updateSettings(body: any) { Object.assign(this.settings, body) }
}
