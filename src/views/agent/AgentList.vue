<template>
  <div class="agent-page">
    <div class="page-header">
      <h2>Agent 智能体工作台</h2>
      <Button type="primary" @click="showCreateModal = true"><PlusOutlined /> 创建智能体</Button>
    </div>

    <Row :gutter="[16, 16]">
      <Col v-for="agent in agents" :key="agent.id" :span="8">
        <Card hoverable @click="router.push(`/agent/${agent.id}`)">
          <template #title>
            <Avatar :src="agent.avatar" style="margin-right: 8px" />
            <span>{{ agent.name }}</span>
            <Tag v-if="agent.builtin" color="blue">内置</Tag>
            <Tag v-else-if="agent.status === 'disabled'" color="default">已禁用</Tag>
          </template>
          <p>{{ agent.description }}</p>
          <div>工具: {{ agent.tools?.length || 0 }} 个</div>
        </Card>
      </Col>
    </Row>

    <Modal v-model:visible="showCreateModal" title="创建智能体" @ok="handleCreate">
      <Form layout="vertical">
        <FormItem label="名称"><Input v-model:value="form.name" /></FormItem>
        <FormItem label="描述"><Textarea v-model:value="form.description" :rows="2" /></FormItem>
        <FormItem label="系统提示词"><Textarea v-model:value="form.systemPrompt" :rows="4" /></FormItem>
      </Form>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import * as agentApi from '@/api/agent'
import { message } from 'ant-design-vue'

const router = useRouter()
const agents = ref<any[]>([])
const showCreateModal = ref(false)
const form = ref({ name: '', description: '', systemPrompt: '' })

async function handleCreate() {
  const agent = await agentApi.createAgent(form.value)
  agents.value.unshift(agent)
  showCreateModal.value = false
  form.value = { name: '', description: '', systemPrompt: '' }
  message.success('创建成功')
}

onMounted(async () => {
  agents.value = await agentApi.fetchAgents()
})
</script>

<style scoped>
.agent-page { padding: 24px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
</style>
