<template>
  <div class="knowledge-page">
    <div class="page-header">
      <h2>知识库管理</h2>
      <Button type="primary" @click="showCreateModal = true"><PlusOutlined /> 新建知识库</Button>
    </div>

    <InputSearch v-model:value="searchText" placeholder="搜索知识库…" style="width: 300px; margin-bottom: 16px" />

    <Row :gutter="[16, 16]">
      <Col v-for="base in filteredBases" :key="base.id" :span="8">
        <Card hoverable @click="router.push(`/knowledge/${base.id}`)">
          <template #title>
            <span>{{ base.name }}</span>
            <Tag v-if="base.permission === 'team'" color="blue">团队</Tag>
            <Tag v-else-if="base.permission === 'public'" color="green">公开</Tag>
            <Tag v-else>私有</Tag>
          </template>
          <p>{{ base.description || '暂无描述' }}</p>
          <div class="base-stats">
            <span>文档: {{ base.documentCount }}</span>
            <span>向量: {{ base.vectorCount }}</span>
            <span>{{ dayjs(base.createdAt).format('YYYY-MM-DD') }}</span>
          </div>
          <template #actions>
            <Button size="small" @click.stop="handleEdit(base)">编辑</Button>
            <Button size="small" danger @click.stop="handleDelete(base)">删除</Button>
          </template>
        </Card>
      </Col>
    </Row>

    <Modal v-model:visible="showCreateModal" title="新建知识库" @ok="handleCreate">
      <Form layout="vertical">
        <FormItem label="名称"><Input v-model:value="form.name" /></FormItem>
        <FormItem label="描述"><Textarea v-model:value="form.description" :rows="3" /></FormItem>
        <FormItem label="权限">
          <RadioGroup v-model:value="form.permission">
            <Radio value="private">私有</Radio>
            <Radio value="team">团队共享</Radio>
          </RadioGroup>
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useKnowledgeStore } from '@/stores/knowledge'
import dayjs from 'dayjs'
import { message, Modal } from 'ant-design-vue'
import * as knowledgeApi from '@/api/knowledge'

const router = useRouter()
const store = useKnowledgeStore()
const searchText = ref('')
const showCreateModal = ref(false)
const form = ref({ name: '', description: '', permission: 'private' as const })

const filteredBases = computed(() =>
  store.bases.filter((b) => !searchText.value || b.name.includes(searchText.value)),
)

async function handleCreate() {
  await store.createBase(form.value)
  showCreateModal.value = false
  form.value = { name: '', description: '', permission: 'private' }
  message.success('创建成功')
}

function handleEdit(base: any) {
  Modal.confirm({ title: '编辑名称', content: '', async onOk() {}})
}

async function handleDelete(base: any) {
  Modal.confirm({ title: `删除「${base.name}」？`, async onOk() {
    await store.removeBase(base.id)
    message.success('已删除')
  }})
}

onMounted(() => store.loadBases())
</script>

<style scoped>
.knowledge-page { padding: 24px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.base-stats { display: flex; gap: 12px; font-size: 12px; color: #999; }
</style>
