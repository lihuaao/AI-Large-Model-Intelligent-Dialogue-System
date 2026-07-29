import { get, post, put } from './request'
import type { Message } from '@/types/chat'

export async function fetchUserProfile(): Promise<{ id: string; username: string; nickname: string; email: string; phone: string; avatar: string }> {
  return get('/user/profile')
}

export async function updateUserProfile(data: { nickname?: string; avatar?: string }): Promise<void> {
  return put('/user/profile', data)
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  return post('/user/change-password', { oldPassword, newPassword })
}

export async function fetchUsageStats(): Promise<{ todayTokens: number; todayCalls: number; monthTokens: number; monthCalls: number; quotaRemaining: number }> {
  return get('/user/usage')
}

export async function fetchFavoriteMessages(): Promise<Message[]> {
  return get('/user/favorites')
}

export async function toggleFavorite(messageId: string): Promise<void> {
  return post(`/messages/${messageId}/favorite`)
}

export async function fetchUserSettings(): Promise<Record<string, any>> {
  return get('/user/settings')
}

export async function saveUserSettings(settings: Record<string, any>): Promise<void> {
  return put('/user/settings', settings)
}
