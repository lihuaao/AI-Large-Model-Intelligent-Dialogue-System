<template>
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px">
      <h2>日志监控</h2>
      <div style="display: flex; gap: 8px">
        <DatePicker placeholder="开始日期" />
        <DatePicker placeholder="结束日期" />
        <Button @click="handleExport">导出 Excel</Button>
      </div>
    </div>

    <Tabs v-model:activeKey="tab">
      <TabPane key="chat" tab="对话日志">
        <Table :dataSource="logs" :columns="chatColumns" row-key="id" :pagination="{ total, pageSize: 20, onChange: (p: number) => { page = p; loadLogs() } }">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <Tag :color="record.status === 'success' ? 'success' : 'error'">{{ record.status }}</Tag>
            </template>
          </template>
        </Table>
      </TabPane>
      <TabPane key="error" tab="错误日志">
        <Table :dataSource="errorLogs" :columns="errorColumns" row-key="id" />
      </TabPane>
      <TabPane key="stats" tab="用量大盘">
        <div ref="chartRef" style="height: 300px; background: #f5f5f5; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #999">
          用量统计图表（集成 ECharts）
        </div>
      </TabPane>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as adminApi from '@/api/admin'
import { message } from 'ant-design-vue'

const tab = ref('chat')
const logs = ref<any[]>([])
const errorLogs = ref<any[]>([])
const total = ref(0)
const page = ref(1)

const chatColumns = [
  { title: '用户', dataIndex: 'username', key: 'username' },
  { title: '模型', dataIndex: 'model', key: 'model' },
  { title: 'Token', dataIndex: 'tokens', key: 'tokens' },
  { title: '耗时', key: 'duration', render: (_: any, r: any) => `${r.duration}ms` },
  { title: '状态', key: 'status' },
  { title: '时间', dataIndex: 'timestamp', key: 'timestamp' },
]

const errorColumns = [
  { title: '用户', dataIndex: 'username', key: 'username' },
  { title: '错误信息', dataIndex: 'error', key: 'error' },
  { title: '模型', dataIndex: 'model', key: 'model' },
  { title: 'IP', dataIndex: 'ip', key: 'ip' },
  { title: '时间', dataIndex: 'timestamp', key: 'timestamp' },
]

async function loadLogs() {
  const res = await adminApi.fetchLogs({ page: page.value, pageSize: 20 })
  logs.value = res.list
  total.value = res.total
}

function handleExport() {
  message.success('导出中…')
}

onMounted(() => loadLogs())
</script>
