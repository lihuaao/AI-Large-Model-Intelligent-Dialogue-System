<template>
  <a-layout class="admin-layout">
    <a-layout-sider v-model:collapsed="collapsed" collapsible theme="dark" width="240">
      <div class="admin-logo">
        <RobotOutlined style="font-size: 20px; margin-right: 8px" />
        <span v-show="!collapsed">管理后台</span>
      </div>
      <a-menu mode="inline" theme="dark" :selected-keys="[route.path]" @click="(e: { key: string }) => router.push(e.key)">
        <a-menu-item key="/admin/users"><TeamOutlined />用户管理</a-menu-item>
        <a-menu-item key="/admin/models"><CloudServerOutlined />模型网关</a-menu-item>
        <a-menu-item key="/admin/logs"><FileTextOutlined />日志监控</a-menu-item>
        <a-menu-item key="/admin/settings"><SettingOutlined />系统设置</a-menu-item>
      </a-menu>
    </a-layout-sider>
    <a-layout>
      <a-layout-header class="admin-header">
        <span>管理后台</span>
        <a-button type="link" @click="router.push('/chat')">返回前台</a-button>
      </a-layout-header>
      <a-layout-content class="admin-content">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { RobotOutlined, TeamOutlined, CloudServerOutlined, FileTextOutlined, SettingOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const collapsed = ref(false)
</script>

<style scoped>
.admin-layout { height: 100vh; }
.admin-logo {
  height: 64px; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 16px; font-weight: 600;
}
.admin-header {
  background: #fff; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; font-size: 16px; font-weight: 600;
}
.admin-content {
  margin: 16px; background: #fff; border-radius: 8px; padding: 24px; overflow: auto;
}
</style>
