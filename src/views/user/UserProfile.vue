<template>
  <div class="user-profile">
    <a-card title="账户信息">
      <div class="profile-header">
        <Avatar :size="80" icon="user" style="background: #1677ff" />
        <div>
          <h3>{{ profile.nickname || '用户' }}</h3>
          <p style="color: #999">{{ profile.email }}</p>
        </div>
      </div>
      <Divider />
      <Form layout="vertical" style="max-width: 400px">
        <FormItem label="昵称"><Input v-model:value="profile.nickname" /></FormItem>
        <FormItem label="邮箱"><Input v-model:value="profile.email" disabled /></FormItem>
        <FormItem label="手机号"><Input v-model:value="profile.phone" /></FormItem>
        <Button type="primary" @click="handleSave">保存</Button>
      </Form>
    </a-card>

    <a-card title="修改密码" style="margin-top: 16px">
      <Form layout="vertical" style="max-width: 400px">
        <FormItem label="旧密码"><Input.Password v-model:value="password.old" /></FormItem>
        <FormItem label="新密码"><Input.Password v-model:value="password.new" /></FormItem>
        <FormItem label="确认新密码"><Input.Password v-model:value="password.confirm" /></FormItem>
        <Button type="primary" @click="handleChangePassword">修改</Button>
      </Form>
    </a-card>

    <a-card title="用量统计" style="margin-top: 16px">
      <Row :gutter="16">
        <Col :span="6" v-for="stat in usageStats" :key="stat.label">
          <Statistic :title="stat.label" :value="stat.value" :suffix="stat.unit" />
        </Col>
      </Row>
      <Divider />
      <div ref="chartRef" style="height: 200px; background: #f5f5f5; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #999">
        用量趋势图表（集成 ECharts）
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as userApi from '@/api/user'
import { message, Input } from 'ant-design-vue'

const profile = ref({ nickname: '', email: '', phone: '', avatar: '' })
const password = ref({ old: '', new: '', confirm: '' })
const usageStats = ref([
  { label: '今日 Token', value: 0, unit: '' },
  { label: '今日对话', value: 0, unit: '次' },
  { label: '本月 Token', value: 0, unit: '' },
  { label: '剩余额度', value: 0, unit: '' },
])

async function handleSave() {
  await userApi.updateUserProfile({ nickname: profile.value.nickname, avatar: profile.value.avatar })
  message.success('已保存')
}

async function handleChangePassword() {
  if (password.value.new !== password.value.confirm) {
    message.error('两次密码不一致')
    return
  }
  await userApi.changePassword(password.value.old, password.value.new)
  message.success('密码已修改')
  password.value = { old: '', new: '', confirm: '' }
}

onMounted(async () => {
  const p = await userApi.fetchUserProfile()
  profile.value = p as any
  const stats = await userApi.fetchUsageStats()
  usageStats.value = [
    { label: '今日 Token', value: stats.todayTokens, unit: '' },
    { label: '今日对话', value: stats.todayCalls, unit: '次' },
    { label: '本月 Token', value: stats.monthTokens, unit: '' },
    { label: '剩余额度', value: stats.quotaRemaining, unit: '' },
  ]
})
</script>

<style scoped>
.user-profile { padding: 24px; max-width: 800px; margin: 0 auto; }
.profile-header { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; }
</style>
