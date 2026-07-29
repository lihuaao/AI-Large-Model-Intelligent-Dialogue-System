import { Controller, Get, Post, Put, Delete, Param, Body, Query, UploadedFile, UseInterceptors } from '@nestjs/common'
import { ApiTags, ApiOperation } from '@nestjs/swagger'
import { FileInterceptor } from '@nestjs/platform-express'
// 导入 Service 中的实体类型，显式声明 Controller 返回类型以避免 TS4053 错误
import { KnowledgeService, type KnowledgeBase, type Document } from './knowledge.service'

@ApiTags('知识库')
@Controller('knowledge')
export class KnowledgeController {
  constructor(private knowledgeService: KnowledgeService) {}

  @Get('bases')
  @ApiOperation({ summary: '知识库列表' })
  async getBases(): Promise<KnowledgeBase[]> {
    return this.knowledgeService.getBases()
  }

  @Get('bases/:id')
  @ApiOperation({ summary: '知识库详情' })
  async getBase(@Param('id') id: string): Promise<KnowledgeBase> {
    return this.knowledgeService.getBase(id)
  }

  @Post('bases')
  @ApiOperation({ summary: '创建知识库' })
  async createBase(@Body() body: { name: string; description?: string; permission?: string }): Promise<KnowledgeBase> {
    return this.knowledgeService.createBase(body)
  }

  @Put('bases/:id')
  @ApiOperation({ summary: '更新知识库' })
  async updateBase(@Param('id') id: string, @Body() body: any): Promise<KnowledgeBase> {
    return this.knowledgeService.updateBase(id, body)
  }

  @Delete('bases/:id')
  @ApiOperation({ summary: '删除知识库' })
  async deleteBase(@Param('id') id: string): Promise<void> {
    return this.knowledgeService.deleteBase(id)
  }

  @Get('bases/:id/documents')
  @ApiOperation({ summary: '文档列表' })
  async getDocuments(@Param('id') id: string): Promise<Document[]> {
    return this.knowledgeService.getDocuments(id)
  }

  @Post('bases/:id/documents')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: '上传文档' })
  async uploadDocument(@Param('id') id: string, @UploadedFile() file: Express.Multer.File): Promise<Document> {
    return this.knowledgeService.uploadDocument(id, file)
  }

  @Delete('bases/:id/documents/:docId')
  @ApiOperation({ summary: '删除文档' })
  async deleteDocument(@Param('id') id: string, @Param('docId') docId: string): Promise<void> {
    return this.knowledgeService.deleteDocument(id, docId)
  }

  @Post('bases/:id/documents/:docId/reparse')
  @ApiOperation({ summary: '重新解析文档' })
  async reparseDocument(@Param('id') id: string, @Param('docId') docId: string): Promise<void> {
    return this.knowledgeService.reparseDocument(id, docId)
  }

  @Put('bases/:id/strategy')
  @ApiOperation({ summary: '更新解析策略' })
  async updateStrategy(@Param('id') id: string, @Body() body: any): Promise<void> {
    return this.knowledgeService.updateStrategy(id, body)
  }

  @Post('search')
  @ApiOperation({ summary: '知识库检索' })
  async search(@Body() body: { knowledgeBaseIds: string[]; query: string; topK: number }): Promise<any[]> {
    return this.knowledgeService.search(body)
  }

  @Post('test-retrieval')
  @ApiOperation({ summary: '检索测试' })
  async testRetrieval(@Body() body: { knowledgeBaseId: string; query: string; topK: number; hybrid: boolean }): Promise<any[]> {
    return this.knowledgeService.testRetrieval(body)
  }
}
