<template>
  <div class="agent-detail" v-if="agent">
    <div class="detail-header">
      <Button @click="router.push('/agent')"><ArrowLeftOutlined /></Button>
      <h2>{{ agent.name }}</h2>
    </div>

    <Tabs v-model:activeKey="activeTab">
      <TabPane key="basic" tab="基础配置">
        <Form layout="vertical" style="max-width: 600px">
          <FormItem label="名称"><Input v-model:value="agent.name" /></FormItem>
          <FormItem label="描述"><Textarea v-model:value="agent.description" :rows="2" /></FormItem>
          <FormItem label="系统提示词"><Textarea v-model:value="agent.systemPrompt" :rows="6" /></FormItem>
          <Button type="primary" @click="handleSave">保存</Button>
        </Form>
      </TabPane>

      <TabPane key="tools" tab="工具配置">
        <div style="margin-bottom: 12px">
          <Button size="small" @click="showAddTool = true"><PlusOutlined /> 添加工具</Button>
        </div>
        <Table :dataSource="tools" :columns="toolColumns" row-key="id">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'type'">
              <Tag :color="record.type === 'builtin' ? 'green' : 'blue'">{{ record.type === 'builtin' ? '内置' : 'HTTP' }}</Tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <Switch v-model:checked="record.enabled" @change="() => handleToggleTool(record)" />
              <Button size="small" danger style="margin-left: 8px" @click="handleDeleteTool(record)">移除</Button>
            </template>
          </template>
        </Table>

        <Modal v-model:visible="showAddTool" title="添加工具" @ok="handleAddTool">
          <Form layout="vertical">
            <FormItem label="工具名称"><Input v-model:value="toolForm.name" /></FormItem>
            <FormItem label="类型">
              <RadioGroup v-model:value="toolForm.type">
                <Radio value="builtin">内置工具</Radio>
                <Radio value="http">HTTP 接口</Radio>
              </RadioGroup>
            </FormItem>
            <template v-if="toolForm.type === 'http'">
              <FormItem label="接口地址"><Input v-model:value="toolForm.url" placeholder="https://api.example.com/query" /></FormItem>
              <FormItem label="请求方法">
                <Select v-model:value="toolForm.method">
                  <SelectOption value="GET">GET</SelectOption>
                  <SelectOption value="POST">POST</SelectOption>
                </Select>
              </FormItem>
              <FormItem v-for="(p, i) in toolForm.parameters" :key="i" :label="`参数 ${i + 1}`">
                <div style="display: flex; gap: 4px">
                  <Input v-model:value="p.name" placeholder="参数名" style="width: 120px" />
                  <Select v-model:value="p.type" style="width: 100px">
                    <SelectOption value="string">string</SelectOption>
                    <SelectOption value="number">number</SelectOption>
                  </Select>
                  <Input v-model:value="p.description" placeholder="描述" style="flex: 1" />
                  <Button @click="toolForm.parameters.splice(i, 1)">×</Button>
                </div>
              </FormItem>
              <Button size="small" @click="toolForm.parameters.push({ name: '', type: 'string', description: '', required: false })">+ 添加参数</Button>
            </template>
          </Form>
        </Modal>
      </TabPane>

      <TabPane key="workflow" tab="工作流编排">
        <div class="workflow-placeholder">
          <div v-for="(node, i) in workflowNodes" :key="node.id" class="workflow-node">
            <div class="node-header">{{ node.label }}</div>
            <div class="node-body">{{ node.type }}</div>
          </div>
          <div v-if="!workflowNodes.length" style="text-align: center; padding: 40px; color: #999">
            <ApartmentOutlined style="font-size: 48px; display: block; margin-bottom: 12px" />
            暂无工作流，点击下方按钮创建
          </div>
        </div>
        <Button type="dashed" block style="margin-top: 12px"><PlusOutlined /> 添加流程节点</Button>
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as agentApi from '@/api/agent'
import { message } from 'ant-design-vue'
import { ApartmentOutlined } from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()
const agent = ref<any>(null)
const tools = ref<any[]>([])
const activeTab = ref('basic')
const showAddTool = ref(false)
const workflowNodes = ref<any[]>([])

const toolColumns = [
  { title: '工具名称', dataIndex: 'name', key: 'name' },
  { title: '类型', key: 'type' },
  { title: '描述', dataIndex: 'description', key: 'description' },
  { title: '启用', key: 'action' },
]

const toolForm = ref({
  name: '', type: 'builtin' as 'builtin' | 'http', url: '', method: 'GET' as 'GET' | 'POST' | 'PUT' | 'DELETE', parameters: [] as { name: string; type: 'string' | 'number' | 'boolean'; description: string; required: boolean }[],
})

async function handleSave() {
  await agentApi.updateAgent(route.params.id as string, agent.value)
  message.success('已保存')
}

async function handleAddTool() {
  const tool = await agentApi.saveTool({
    name: toolForm.value.name,
    type: toolForm.value.type,
    config: { url: toolForm.value.url, method: toolForm.value.method, headers: {}, parameters: toolForm.value.parameters },
    enabled: true,
  })
  tools.value.push(tool)
  showAddTool.value = false
  toolForm.value = { name: '', type: 'builtin', url: '', method: 'GET', parameters: [] }
  message.success('已添加')
}

function handleToggleTool(record: any) {
  message.success(`${record.enabled ? '已启用' : '已禁用'}`)
}

async function handleDeleteTool(record: any) {
  await agentApi.deleteTool(record.id)
  tools.value = tools.value.filter((t) => t.id !== record.id)
  message.success('已移除')
}

onMounted(async () => {
  agent.value = await agentApi.fetchAgent(route.params.id as string)
  tools.value = await agentApi.fetchTools()
})
</script>

<style scoped>
.agent-detail { padding: 24px; }
.detail-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.workflow-placeholder { min-height: 200px; border: 2px dashed #d9d9d9; border-radius: 8px; padding: 16px; }
.workflow-node { background: #f5f5f5; border-radius: 8px; padding: 12px; margin-bottom: 8px; }
.node-header { font-weight: 600; margin-bottom: 4px; }
</style>
