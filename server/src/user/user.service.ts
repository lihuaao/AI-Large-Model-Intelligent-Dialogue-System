import { Injectable, BadRequestException } from '@nestjs/common'

@Injectable()
export class UserService {
  private profile = { id: '1', username: 'user', nickname: '用户', email: 'user@example.com', phone: '13800138000', avatar: '' }
  private settings = { theme: 'light', fontSize: 14, autoScroll: true, streamAnimation: true, autoRead: false }
  private favorites: any[] = []

  async getProfile() { return this.profile }

  async updateProfile(body: any) { Object.assign(this.profile, body); return this.profile }

  async changePassword(body: { oldPassword: string; newPassword: string }) {
    if (body.oldPassword === body.newPassword) throw new BadRequestException('新旧密码不能相同')
    return { message: '密码修改成功' }
  }

  async getUsage() {
    return {
      todayTokens: 12580, todayCalls: 23,
      monthTokens: 258000, monthCalls: 456,
      quotaRemaining: 974200,
    }
  }

  async getFavorites() { return this.favorites }

  async getSettings() { return this.settings }

  async saveSettings(body: any) { Object.assign(this.settings, body); return this.settings }
}
