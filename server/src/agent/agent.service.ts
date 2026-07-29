import { Injectable, NotFoundException } from '@nestjs/common'

@Injectable()
export class AgentService {
  private agents: any[] = [
    { id: '1', name: '代码执行助手', description: '编写和调试代码', systemPrompt: '你是一个代码助手', tools: ['code-sandbox'], status: 'active', builtin: true, createdAt: new Date().toISOString() },
    { id: '2', name: '数据查询助手', description: '查询和分析数据', systemPrompt: '你是一个数据分析师', tools: ['data-query'], status: 'active', builtin: true, createdAt: new Date().toISOString() },
    { id: '3', name: '报表生成器', description: '生成数据报表', systemPrompt: '你是一个报表专家', tools: ['chart'], status: 'active', builtin: true, createdAt: new Date().toISOString() },
  ]
  private tools: any[] = [
    { id: '1', name: '计算器', description: '数学计算', type: 'builtin', enabled: true },
    { id: '2', name: '代码沙盒', description: '安全执行代码', type: 'builtin', enabled: true },
    { id: '3', name: '时间查询', description: '查询当前时间', type: 'builtin', enabled: true },
  ]
  private workflows: any[] = []
  private counter = 3

  private generateId() { return String(++this.counter) }

  async findAll() { return this.agents }

  async findOne(id: string) {
    const agent = this.agents.find((a) => a.id === id)
    if (!agent) throw new NotFoundException('智能体不存在')
    return agent
  }

  async create(body: any) {
    const agent = { id: this.generateId(), ...body, tools: body.tools || [], status: 'active', createdAt: new Date().toISOString() }
    this.agents.push(agent)
    return agent
  }

  async update(id: string, body: any) {
    const agent = await this.findOne(id)
    Object.assign(agent, body)
    return agent
  }

  async remove(id: string) { this.agents = this.agents.filter((a) => a.id !== id) }

  async getTools() { return this.tools }

  async saveTool(body: any) {
    const tool = { id: this.generateId(), ...body }
    this.tools.push(tool)
    return tool
  }

  async deleteTool(id: string) { this.tools = this.tools.filter((t) => t.id !== id) }

  async testTool(id: string) {
    return { success: true, message: '连接成功' }
  }

  async getWorkflows() { return this.workflows }

  async saveWorkflow(body: any) {
    const workflow = { id: this.generateId(), ...body }
    this.workflows.push(workflow)
    return workflow
  }

  async runWorkflow(id: string, input: string) {
    return { output: `工作流执行结果：已处理输入「${input}」` }
  }
}
