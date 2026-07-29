import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common'
import { ApiTags, ApiOperation } from '@nestjs/swagger'
import { AgentService } from './agent.service'

@ApiTags('智能体')
@Controller('agents')
export class AgentController {
  constructor(private agentService: AgentService) {}

  @Get()
  @ApiOperation({ summary: '智能体列表' })
  async findAll() { return this.agentService.findAll() }

  @Get(':id')
  @ApiOperation({ summary: '智能体详情' })
  async findOne(@Param('id') id: string) { return this.agentService.findOne(id) }

  @Post()
  @ApiOperation({ summary: '创建智能体' })
  async create(@Body() body: any) { return this.agentService.create(body) }

  @Put(':id')
  @ApiOperation({ summary: '更新智能体' })
  async update(@Param('id') id: string, @Body() body: any) { return this.agentService.update(id, body) }

  @Delete(':id')
  @ApiOperation({ summary: '删除智能体' })
  async remove(@Param('id') id: string) { return this.agentService.remove(id) }

  @Get('tools')
  @ApiOperation({ summary: '工具列表' })
  async getTools() { return this.agentService.getTools() }

  @Post('tools')
  @ApiOperation({ summary: '保存工具' })
  async saveTool(@Body() body: any) { return this.agentService.saveTool(body) }

  @Delete('tools/:id')
  @ApiOperation({ summary: '删除工具' })
  async deleteTool(@Param('id') id: string) { return this.agentService.deleteTool(id) }

  @Post('tools/:id/test')
  @ApiOperation({ summary: '测试工具连接' })
  async testTool(@Param('id') id: string) { return this.agentService.testTool(id) }

  @Get('workflows')
  @ApiOperation({ summary: '工作流列表' })
  async getWorkflows() { return this.agentService.getWorkflows() }

  @Post('workflows')
  @ApiOperation({ summary: '保存工作流' })
  async saveWorkflow(@Body() body: any) { return this.agentService.saveWorkflow(body) }

  @Post('workflows/:id/run')
  @ApiOperation({ summary: '运行工作流' })
  async runWorkflow(@Param('id') id: string, @Body() body: { input: string }) {
    return this.agentService.runWorkflow(id, body.input)
  }
}
