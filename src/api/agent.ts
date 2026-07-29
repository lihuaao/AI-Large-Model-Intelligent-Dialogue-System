import { get, post, put, del } from './request'
import type { Agent, ToolDefinition, Workflow } from '@/types/agent'

export async function fetchAgents(): Promise<Agent[]> {
  return get('/agents')
}

export async function fetchAgent(id: string): Promise<Agent> {
  return get(`/agents/${id}`)
}

export async function createAgent(data: Partial<Agent>): Promise<Agent> {
  return post('/agents', data)
}

export async function updateAgent(id: string, data: Partial<Agent>): Promise<void> {
  return put(`/agents/${id}`, data)
}

export async function deleteAgent(id: string): Promise<void> {
  return del(`/agents/${id}`)
}

export async function fetchTools(): Promise<ToolDefinition[]> {
  return get('/agents/tools')
}

export async function saveTool(data: Partial<ToolDefinition>): Promise<ToolDefinition> {
  return post('/agents/tools', data)
}

export async function deleteTool(id: string): Promise<void> {
  return del(`/agents/tools/${id}`)
}

export async function testToolConnection(id: string): Promise<{ success: boolean; message: string }> {
  return post(`/agents/tools/${id}/test`)
}

export async function fetchWorkflows(): Promise<Workflow[]> {
  return get('/agents/workflows')
}

export async function saveWorkflow(data: Partial<Workflow>): Promise<Workflow> {
  return post('/agents/workflows', data)
}

export async function runWorkflow(id: string, input: string): Promise<{ output: string }> {
  return post(`/agents/workflows/${id}/run`, { input })
}
