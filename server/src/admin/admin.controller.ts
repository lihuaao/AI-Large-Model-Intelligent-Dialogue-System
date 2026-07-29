import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common'
import { ApiTags, ApiOperation } from '@nestjs/swagger'
import { AdminService } from './admin.service'

@ApiTags('管理后台')
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('users')
  @ApiOperation({ summary: '用户列表' })
  async getUsers(@Query('page') page = 1, @Query('pageSize') pageSize = 20, @Query('keyword') keyword?: string) {
    return this.adminService.getUsers(page, pageSize, keyword)
  }

  @Put('users/:id')
  @ApiOperation({ summary: '更新用户' })
  async updateUser(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateUser(id, body)
  }

  @Get('user-groups')
  @ApiOperation({ summary: '用户分组' })
  async getUserGroups() { return this.adminService.getUserGroups() }

  @Post('user-groups')
  @ApiOperation({ summary: '创建分组' })
  async createUserGroup(@Body() body: any) { return this.adminService.createUserGroup(body) }

  @Get('model-providers')
  @ApiOperation({ summary: '模型服务商列表' })
  async getModelProviders() { return this.adminService.getModelProviders() }

  @Post('model-providers')
  @ApiOperation({ summary: '添加服务商' })
  async saveModelProvider(@Body() body: any) { return this.adminService.saveModelProvider(body) }

  @Put('model-providers/:id')
  @ApiOperation({ summary: '更新服务商' })
  async updateModelProvider(@Param('id') id: string, @Body() body: any) { return this.adminService.updateModelProvider(id, body) }

  @Delete('model-providers/:id')
  @ApiOperation({ summary: '删除服务商' })
  async deleteModelProvider(@Param('id') id: string) { return this.adminService.deleteModelProvider(id) }

  @Get('logs')
  @ApiOperation({ summary: '日志列表' })
  async getLogs(@Query('page') page = 1, @Query('pageSize') pageSize = 20, @Query('userId') userId?: string, @Query('status') status?: string) {
    return this.adminService.getLogs(page, pageSize, userId, status)
  }

  @Get('stats/usage')
  @ApiOperation({ summary: '用量统计' })
  async getUsageStats(@Query('range') range: string) { return this.adminService.getUsageStats(range) }

  @Get('settings')
  @ApiOperation({ summary: '获取系统设置' })
  async getSettings() { return this.adminService.getSettings() }

  @Put('settings')
  @ApiOperation({ summary: '更新系统设置' })
  async updateSettings(@Body() body: any) { return this.adminService.updateSettings(body) }

  @Post('clear-cache')
  @ApiOperation({ summary: '清理缓存' })
  async clearCache() { return { message: '缓存已清理' } }
}
