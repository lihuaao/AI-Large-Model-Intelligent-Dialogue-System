export type AgentStatus = 'active' | 'disabled'

export interface Agent {
  id: string
  name: string
  description: string
  avatar?: string
  systemPrompt: string
  tools: string[]
  status: AgentStatus
  builtin?: boolean
  createdAt: string
}

export interface ToolDefinition {
  id: string
  name: string
  description: string
  type: 'builtin' | 'http'
  config?: HttpToolConfig
  enabled: boolean
}

export interface HttpToolConfig {
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers: Record<string, string>
  parameters: ToolParameter[]
}

export interface ToolParameter {
  name: string
  type: 'string' | 'number' | 'boolean'
  description: string
  required: boolean
}

export interface WorkflowNode {
  id: string
  type: 'input' | 'knowledge' | 'tool' | 'llm' | 'output'
  label: string
  config: Record<string, any>
  position: { x: number; y: number }
}

export interface WorkflowEdge {
  id: string
  source: string
  target: string
}

export interface Workflow {
  id: string
  name: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  createdAt: string
}
