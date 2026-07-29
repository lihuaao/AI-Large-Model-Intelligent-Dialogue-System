<template>
  <div>
    <h2 style="margin-bottom: 16px">系统设置</h2>

    <a-card title="平台基础设置" style="margin-bottom: 16px">
      <Form layout="vertical" style="max-width: 500px">
        <FormItem label="站点名称"><Input v-model:value="config.siteName" /></FormItem>
        <FormItem label="Logo URL"><Input v-model:value="config.logo" /></FormItem>
        <FormItem label="开放注册">
          <Switch v-model:checked="config.enableRegister" />
        </FormItem>
        <FormItem label="登录方式">
          <CheckboxGroup v-model:value="config.loginMethods">
            <Checkbox value="password">密码登录</Checkbox>
            <Checkbox value="sms">短信登录</Checkbox>
            <Checkbox value="sso">SSO 单点登录</Checkbox>
          </CheckboxGroup>
        </FormItem>
        <Button type="primary" @click="handleSave">保存设置</Button>
      </Form>
    </a-card>

    <a-card title="存储配置" style="margin-bottom: 16px">
      <Form layout="vertical" style="max-width: 500px">
        <FormItem label="向量数据库">
          <Select v-model:value="config.vectorDb">
            <SelectOption value="pgvector">PgVector</SelectOption>
            <SelectOption value="milvus">Milvus</SelectOption>
          </Select>
        </FormItem>
        <FormItem label="文件存储路径"><Input v-model:value="config.fileStorage" /></FormItem>
      </Form>
    </a-card>

    <a-card title="安全配置" style="margin-bottom: 16px">
      <Form layout="vertical" style="max-width: 500px">
        <FormItem label="IP 白名单">
          <Select mode="tags" v-model:value="config.ipWhitelist" placeholder="输入 IP 地址后回车" />
        </FormItem>
        <FormItem label="JWT 过期时间">
          <Select v-model:value="config.jwtExpiresIn">
            <SelectOption value="1h">1 小时</SelectOption>
            <SelectOption value="24h">24 小时</SelectOption>
            <SelectOption value="7d">7 天</SelectOption>
            <SelectOption value="30d">30 天</SelectOption>
          </Select>
        </FormItem>
      </Form>
    </a-card>

    <a-card title="运维操作">
      <Space>
        <Button @click="handleClearCache">清理缓存</Button>
        <Button danger>一键重置系统</Button>
      </Space>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as adminApi from '@/api/admin'
import { message } from 'ant-design-vue'

const config = ref({
  siteName: 'AI 智能对话系统',
  logo: '',
  enableRegister: true,
  loginMethods: ['password'],
  vectorDb: 'pgvector',
  fileStorage: './data/files',
  ipWhitelist: [] as string[],
  jwtExpiresIn: '24h',
})

async function handleSave() {
  await adminApi.updateSystemConfig(config.value)
  message.success('设置已保存')
}

async function handleClearCache() {
  await adminApi.clearCache()
  message.success('缓存已清理')
}

onMounted(async () => {
  try {
    const c = await adminApi.fetchSystemConfig()
    Object.assign(config.value, c)
  } catch {}
})
</script>
