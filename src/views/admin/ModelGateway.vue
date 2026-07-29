<template>
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px">
      <h2>模型网关配置</h2>
      <Button type="primary" @click="showAddProvider = true"><PlusOutlined /> 添加服务商</Button>
    </div>

    <Table :dataSource="providers" :columns="columns" row-key="id">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'enabled'">
          <Switch v-model:checked="record.enabled" @change="() => handleToggleProvider(record)" />
        </template>
        <template v-else-if="column.key === 'action'">
          <Button size="small" @click="handleEdit(record)">编辑</Button>
          <Button size="small" danger @click="handleDelete(record)">删除</Button>
        </template>
      </template>
    </Table>

    <Modal v-model:visible="showAddProvider" title="添加模型服务商" @ok="handleAdd">
      <Form layout="vertical">
        <FormItem label="名称"><Input v-model:value="form.name" /></FormItem>
        <FormItem label="服务商">
          <Select v-model:value="form.provider">
            <SelectOption value="deepseek">DeepSeek</SelectOption>
            <SelectOption value="qwen">通义千问</SelectOption>
            <SelectOption value="ollama">Ollama</SelectOption>
            <SelectOption value="openai">OpenAI</SelectOption>
          </Select>
        </FormItem>
        <FormItem label="API 地址"><Input v-model:value="form.baseUrl" /></FormItem>
        <FormItem label="模型列表（逗号分隔）"><Input v-model:value="form.modelsStr" placeholder="deepseek-chat,deepseek-reasoner" /></FormItem>
      </Form>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as adminApi from '@/api/admin'
import { message } from 'ant-design-vue'

const providers = ref<any[]>([])
const showAddProvider = ref(false)
const form = ref({ name: '', provider: 'deepseek', baseUrl: '', modelsStr: '' })

const columns = [
  { title: '名称', dataIndex: 'name', key: 'name' },
  { title: '服务商', dataIndex: 'provider', key: 'provider' },
  { title: 'API 地址', dataIndex: 'baseUrl', key: 'baseUrl' },
  { title: '模型', key: 'models', render: (_: any, r: any) => r.models?.join(', ') },
  { title: '启用', key: 'enabled' },
  { title: '操作', key: 'action' },
]

async function handleAdd() {
  await adminApi.saveModelProvider({
    name: form.value.name,
    provider: form.value.provider,
    baseUrl: form.value.baseUrl,
    models: form.value.modelsStr.split(',').map((s) => s.trim()),
    enabled: true,
  })
  showAddProvider.value = false
  form.value = { name: '', provider: 'deepseek', baseUrl: '', modelsStr: '' }
  message.success('已添加')
  providers.value = await adminApi.fetchModelProviders()
}

function handleToggleProvider(record: any) {
  adminApi.updateModelProvider(record.id, { enabled: record.enabled })
}

function handleEdit(record: any) {
  message.info(`编辑: ${record.name}`)
}

async function handleDelete(record: any) {
  await adminApi.deleteModelProvider(record.id)
  providers.value = providers.value.filter((p) => p.id !== record.id)
  message.success('已删除')
}

onMounted(async () => {
  providers.value = await adminApi.fetchModelProviders()
})
</script>
