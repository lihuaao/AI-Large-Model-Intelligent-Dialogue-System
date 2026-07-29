export interface User {
  id: string
  username: string
  nickname: string
  email: string
  phone: string
  avatar: string
  role: 'user' | 'admin' | 'super_admin'
  status: 'active' | 'disabled'
  groupId?: string
  dailyTokenLimit: number
  totalTokensUsed: number
  createdAt: string
}

export interface UserGroup {
  id: string
  name: string
  description: string
  memberCount: number
  permissions: string[]
}

export interface ModelProvider {
  id: string
  name: string
  provider: string
  baseUrl: string
  apiKeys: string[]
  models: string[]
  weight: number
  enabled: boolean
}

export interface ApiKey {
  id: string
  key: string
  label: string
  providerId: string
  usageCount: number
  lastUsed: string
  status: 'active' | 'exhausted' | 'error'
}

export interface LogEntry {
  id: string
  userId: string
  username: string
  action: string
  model: string
  tokens: number
  duration: number
  status: 'success' | 'error'
  error?: string
  ip: string
  timestamp: string
}

export interface UsageStats {
  date: string
  totalTokens: number
  totalCalls: number
  modelBreakdown: { model: string; tokens: number }[]
}

export interface SystemConfig {
  siteName: string
  logo: string
  enableRegister: boolean
  loginMethods: string[]
  jwtExpiresIn: string
  ipWhitelist: string[]
  vectorDb: string
  fileStorage: string
}
