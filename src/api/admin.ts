import { get, post, put, del } from './request'
import type { User, UserGroup, ModelProvider, LogEntry, UsageStats, SystemConfig } from '@/types/admin'

export async function fetchUsers(params?: { page?: number; pageSize?: number; keyword?: string }): Promise<{ list: User[]; total: number }> {
  return get('/admin/users', { params: params as any })
}

export async function updateUser(id: string, data: Partial<User>): Promise<void> {
  return put(`/admin/users/${id}`, data)
}

export async function fetchUserGroups(): Promise<UserGroup[]> {
  return get('/admin/user-groups')
}

export async function fetchModelProviders(): Promise<ModelProvider[]> {
  return get('/admin/model-providers')
}

export async function saveModelProvider(data: Partial<ModelProvider>): Promise<ModelProvider> {
  return post('/admin/model-providers', data)
}

export async function updateModelProvider(id: string, data: Partial<ModelProvider>): Promise<void> {
  return put(`/admin/model-providers/${id}`, data)
}

export async function deleteModelProvider(id: string): Promise<void> {
  return del(`/admin/model-providers/${id}`)
}

export async function fetchLogs(params?: { page?: number; pageSize?: number; userId?: string; status?: string }): Promise<{ list: LogEntry[]; total: number }> {
  return get('/admin/logs', { params: params as any })
}

export async function fetchUsageStats(range: 'day' | 'week' | 'month'): Promise<UsageStats[]> {
  return get('/admin/stats/usage', { params: { range } })
}

export async function fetchSystemConfig(): Promise<SystemConfig> {
  return get('/admin/settings')
}

export async function updateSystemConfig(config: Partial<SystemConfig>): Promise<void> {
  return put('/admin/settings', config)
}

export async function clearCache(): Promise<void> {
  return post('/admin/clear-cache')
}
