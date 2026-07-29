<template>
  <div class="kb-detail" v-if="base">
    <div class="detail-header">
      <Button @click="router.push('/knowledge')"><ArrowLeftOutlined /></Button>
      <h2>{{ base.name }}</h2>
    </div>

    <Tabs v-model:activeKey="activeTab">
      <TabPane key="documents" tab="文档管理">
        <div class="upload-area">
          <UploadDragger
            :before-upload="handleUpload"
            accept=".pdf,.doc,.docx,.txt,.md,.xlsx,.png,.jpg"
            :show-upload-list="false"
          >
            <p class="ant-upload-drag-icon"><InboxOutlined /></p>
            <p>拖拽文件到此处，或点击选择文件</p>
            <p>支持 PDF / Word / Excel / TXT / MD / 图片</p>
          </UploadDragger>
        </div>

        <Table :dataSource="documents" :columns="docColumns" row-key="id" style="margin-top: 16px">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <Tag v-if="record.status === 'ready'" color="success">就绪</Tag>
              <Tag v-else-if="record.status === 'parsing'" color="processing">解析中</Tag>
              <Tag v-else-if="record.status === 'error'" color="error">失败</Tag>
              <Tag v-else color="default">待解析</Tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <Button size="small" @click="handleReparse(record)" v-if="record.status === 'error'">重新解析</Button>
              <Button size="small" danger @click="handleDeleteDoc(record)">删除</Button>
            </template>
          </template>
        </Table>
      </TabPane>

      <TabPane key="config" tab="解析配置">
        <Form layout="vertical" style="max-width: 400px">
          <FormItem label="分块大小">
            <Slider v-model:value="strategy.chunkSize" :min="128" :max="2048" :step="64" />
          </FormItem>
          <FormItem label="重叠长度">
            <Slider v-model:value="strategy.chunkOverlap" :min="0" :max="256" :step="16" />
          </FormItem>
          <FormItem label="Embedding 模型">
            <Select v-model:value="strategy.embeddingModel">
              <SelectOption value="text-embedding-ada-002">OpenAI Ada-002</SelectOption>
              <SelectOption value="bge-large-zh">BGE Large Zh</SelectOption>
            </Select>
          </FormItem>
          <FormItem label="图片 OCR">
            <Switch v-model:checked="strategy.enableOcr" />
          </FormItem>
          <Button type="primary" @click="saveStrategy">保存配置</Button>
        </Form>
      </TabPane>

      <TabPane key="test" tab="检索测试">
        <div style="display: flex; gap: 8px; margin-bottom: 16px">
          <InputSearch v-model:value="testQuery" placeholder="输入测试问题…" enter-button="检索" @search="handleTest" />
          <InputNumber v-model:value="topK" :min="1" :max="20" style="width: 80px" />
          <span>混合检索</span>
          <Switch v-model:checked="hybrid" />
        </div>
        <List v-if="testResults.length" :dataSource="testResults">
          <template #renderItem="{ item }">
            <ListItem>
              <ListItemMeta>
                <template #title>{{ item.documentName }}</template>
                <template #description>
                  <p>{{ item.content.slice(0, 300) }}…</p>
                  <div style="color: #1677ff">相似度: {{ (item.score * 100).toFixed(2) }}%</div>
                </template>
              </ListItemMeta>
            </ListItem>
          </template>
        </List>
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useKnowledgeStore } from '@/stores/knowledge'
import * as knowledgeApi from '@/api/knowledge'
import { message } from 'ant-design-vue'

const route = useRoute()
const router = useRouter()
const store = useKnowledgeStore()

const base = ref<any>(null)
const documents = ref<any[]>([])
const activeTab = ref('documents')
const testQuery = ref('')
const topK = ref(5)
const hybrid = ref(false)
const testResults = ref<any[]>([])

const strategy = ref({ chunkSize: 512, chunkOverlap: 64, embeddingModel: 'bge-large-zh', enableOcr: false })

const docColumns = [
  { title: '文件名', dataIndex: 'name', key: 'name' },
  { title: '类型', dataIndex: 'type', key: 'type' },
  { title: '大小', key: 'size', render: (_: any, r: any) => r.size > 1024 ? `${(r.size / 1024).toFixed(1)} KB` : `${r.size} B` },
  { title: '状态', key: 'status' },
  { title: '分块数', dataIndex: 'chunkCount', key: 'chunkCount' },
  { title: '操作', key: 'action' },
]

async function handleUpload(file: File) {
  await store.uploadDoc(route.params.id as string, file)
  message.success(`${file.name} 上传成功`)
  await loadDocuments()
  return false
}

async function loadDocuments() {
  documents.value = await knowledgeApi.fetchDocuments(route.params.id as string)
}

async function handleReparse(doc: any) {
  await knowledgeApi.reparseDocument(route.params.id as string, doc.id)
  message.success('已重新解析')
  await loadDocuments()
}

async function handleDeleteDoc(doc: any) {
  await store.removeDoc(route.params.id as string, doc.id)
  message.success('已删除')
}

async function saveStrategy() {
  await knowledgeApi.updateChunkStrategy(route.params.id as string, strategy.value)
  message.success('已保存')
}

async function handleTest() {
  if (!testQuery.value.trim()) return
  testResults.value = await knowledgeApi.testRetrieval(route.params.id as string, testQuery.value, topK.value, hybrid.value)
}

onMounted(async () => {
  await store.loadBase(route.params.id as string)
  base.value = store.currentBase
  await loadDocuments()
})
</script>

<style scoped>
.kb-detail { padding: 24px; }
.detail-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.upload-area { margin-bottom: 16px; }
</style>
