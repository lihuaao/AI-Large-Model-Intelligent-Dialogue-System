import { Controller, Get, Put, Post, Body } from '@nestjs/common'
import { ApiTags, ApiOperation } from '@nestjs/swagger'
import { UserService } from './user.service'

@ApiTags('用户')
@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('profile')
  @ApiOperation({ summary: '获取用户信息' })
  async getProfile() { return this.userService.getProfile() }

  @Put('profile')
  @ApiOperation({ summary: '更新用户信息' })
  async updateProfile(@Body() body: any) { return this.userService.updateProfile(body) }

  @Post('change-password')
  @ApiOperation({ summary: '修改密码' })
  async changePassword(@Body() body: { oldPassword: string; newPassword: string }) {
    return this.userService.changePassword(body)
  }

  @Get('usage')
  @ApiOperation({ summary: '用量统计' })
  async getUsage() { return this.userService.getUsage() }

  @Get('favorites')
  @ApiOperation({ summary: '收藏列表' })
  async getFavorites() { return this.userService.getFavorites() }

  @Get('settings')
  @ApiOperation({ summary: '获取用户设置' })
  async getSettings() { return this.userService.getSettings() }

  @Put('settings')
  @ApiOperation({ summary: '保存用户设置' })
  async saveSettings(@Body() body: any) { return this.userService.saveSettings(body) }
}
