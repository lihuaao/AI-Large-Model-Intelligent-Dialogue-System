<template>
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px">
      <h2>用户管理</h2>
      <InputSearch v-model:value="keyword" placeholder="搜索用户…" style="width: 250px" @search="loadUsers" />
    </div>

    <Table :dataSource="users" :columns="columns" row-key="id" :pagination="{ total, pageSize, current: page, onChange: (p: number) => { page = p; loadUsers() } }">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'status'">
          <Switch :checked="record.status === 'active'" checked-value="active" un-checked-value="disabled" @change="(v: string | number | boolean) => handleToggleStatus(record, v as 'active' | 'disabled')" />
        </template>
        <template v-else-if="column.key === 'role'">
          <Select v-model:value="record.role" size="small" @change="(v: string) => handleChangeRole(record, v as 'user' | 'admin' | 'super_admin')">
            <SelectOption value="user">普通用户</SelectOption>
            <SelectOption value="admin">管理员</SelectOption>
          </Select>
        </template>
        <template v-else-if="column.key === 'action'">
          <Button size="small" @click="handleEdit(record)">编辑</Button>
        </template>
      </template>
    </Table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as adminApi from '@/api/admin'
import { message } from 'ant-design-vue'

const users = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')

const columns = [
  { title: '用户名', dataIndex: 'username', key: 'username' },
  { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '角色', key: 'role' },
  { title: '状态', key: 'status' },
  { title: 'Token 用量', dataIndex: 'totalTokensUsed', key: 'tokens' },
  { title: '注册时间', dataIndex: 'createdAt', key: 'createdAt' },
  { title: '操作', key: 'action' },
]

async function loadUsers() {
  const res = await adminApi.fetchUsers({ page: page.value, pageSize: pageSize.value, keyword: keyword.value })
  users.value = res.list
  total.value = res.total
}

async function handleToggleStatus(record: any, val: 'active' | 'disabled') {
  await adminApi.updateUser(record.id, { status: val })
  message.success('已更新')
}

async function handleChangeRole(record: any, val: 'user' | 'admin' | 'super_admin') {
  await adminApi.updateUser(record.id, { role: val })
  message.success('角色已更新')
}

function handleEdit(record: any) {
  message.info(`编辑用户: ${record.username}`)
}

onMounted(() => loadUsers())
</script>
