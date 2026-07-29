import {
  Controller, Get, Post, Put, Delete, Param, Body, Query, Res, HttpCode, HttpStatus, Sse,
} from '@nestjs/common'
import { ApiTags, ApiOperation } from '@nestjs/swagger'
import { Response } from 'express'
// 导入 Service 中的实体类型，显式声明 Controller 返回类型以避免 TS4053 错误
import { ChatService, type Conversation, type Group, type SystemPrompt } from './chat.service'
import { Public } from '../common/decorators/public.decorator'

@ApiTags('对话')
@Controller('conversations')
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Get()
  @ApiOperation({ summary: '获取会话列表' })
  async findAll(): Promise<Conversation[]> {
    return this.chatService.findAll()
  }

  @Get(':id')
  @ApiOperation({ summary: '获取会话详情' })
  async findOne(@Param('id') id: string): Promise<Conversation> {
    return this.chatService.findOne(id)
  }

  @Post()
  @ApiOperation({ summary: '创建会话' })
  async create(@Body() body: { title?: string; model?: string; groupId?: string }): Promise<Conversation> {
    return this.chatService.create(body)
  }

  @Put(':id')
  @ApiOperation({ summary: '更新会话' })
  async update(@Param('id') id: string, @Body() body: any): Promise<Conversation> {
    return this.chatService.update(id, body)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除会话' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.chatService.remove(id)
  }

  @Post(':id/chat')
  @ApiOperation({ summary: '流式对话' })
  async chat(
    @Param('id') id: string,
    @Body() body: { model: string; messages: { role: string; content: string }[]; stream?: boolean; temperature?: number; max_tokens?: number },
    @Res() res: Response,
  ): Promise<void> {
    if (body.stream !== false) {
      res.setHeader('Content-Type', 'text/event-stream')
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Connection', 'keep-alive')
      res.setHeader('X-Accel-Buffering', 'no')

      try {
        await this.chatService.streamChat(body, res)
      } catch (err: any) {
        res.write(`data: ${JSON.stringify({ error: { message: err.message } })}\n\n`)
        res.write('data: [DONE]\n\n')
        res.end()
      }
    } else {
      const result = await this.chatService.chat(body)
      res.json(result)
    }
  }

  @Post(':id/clear')
  @ApiOperation({ summary: '清空会话消息' })
  async clearMessages(@Param('id') id: string): Promise<void> {
    return this.chatService.clearMessages(id)
  }

  @Get(':id/export')
  @ApiOperation({ summary: '导出对话' })
  async export(@Param('id') id: string, @Query('format') format: string, @Res() res: Response): Promise<void> {
    const content = await this.chatService.exportConversation(id, format)
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="conversation-${id}.md"`)
    res.send(content)
  }

  @Get('groups')
  @ApiOperation({ summary: '获取分组列表' })
  async getGroups(): Promise<Group[]> {
    return this.chatService.getGroups()
  }

  @Post('groups')
  @ApiOperation({ summary: '创建分组' })
  async createGroup(@Body() body: { name: string; icon?: string }): Promise<Group> {
    return this.chatService.createGroup(body)
  }

  @Delete('groups/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除分组' })
  async deleteGroup(@Param('id') id: string): Promise<void> {
    return this.chatService.deleteGroup(id)
  }
}

@ApiTags('模型')
@Controller('models')
export class ModelController {
  constructor(private chatService: ChatService) {}

  @Get()
  @ApiOperation({ summary: '获取可用模型列表' })
  async getModels(): Promise<any[]> {
    return this.chatService.getModels()
  }
}

@ApiTags('提示词')
@Controller('prompts')
export class PromptController {
  constructor(private chatService: ChatService) {}

  @Get()
  @ApiOperation({ summary: '获取系统提示词列表' })
  async findAll(): Promise<SystemPrompt[]> {
    return this.chatService.getSystemPrompts()
  }

  @Post()
  @ApiOperation({ summary: '保存系统提示词' })
  async create(@Body() body: { name: string; content: string; category?: string }): Promise<SystemPrompt> {
    return this.chatService.saveSystemPrompt(body)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除系统提示词' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.chatService.deleteSystemPrompt(id)
  }
}

@ApiTags('消息')
@Controller('messages')
export class MessageController {
  constructor(private chatService: ChatService) {}

  @Post(':id/feedback')
  @ApiOperation({ summary: '消息反馈' })
  async feedback(@Param('id') id: string, @Body() body: { feedback: 'like' | 'dislike' }): Promise<void> {
    return this.chatService.feedback(id, body.feedback)
  }

  @Post(':id/favorite')
  @ApiOperation({ summary: '收藏/取消收藏消息' })
  async toggleFavorite(@Param('id') id: string): Promise<boolean> {
    return this.chatService.toggleFavorite(id)
  }
}
