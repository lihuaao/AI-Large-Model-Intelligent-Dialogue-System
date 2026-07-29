<template>
  <div class="navbar">
    <div class="navbar-left">
      <Button type="text" @click="appStore.toggleSidebar">
        <MenuFoldOutlined v-if="appStore.sidebarCollapsed" />
        <MenuUnfoldOutlined v-else />
      </Button>
      <Select
        v-model:value="appStore.currentModel"
        style="width: 200px; margin-left: 12px"
        size="small"
        @change="handleModelChange"
      >
        <SelectOptGroup label="DeepSeek">
          <SelectOption value="deepseek-chat">DeepSeek Chat</SelectOption>
          <SelectOption value="deepseek-reasoner">DeepSeek Reasoner</SelectOption>
        </SelectOptGroup>
        <SelectOptGroup label="通义千问">
          <SelectOption value="qwen-max">Qwen-Max</SelectOption>
          <SelectOption value="qwen-plus">Qwen-Plus</SelectOption>
        </SelectOptGroup>
        <SelectOptGroup label="本地模型">
          <SelectOption value="ollama/llama3">Ollama Llama3</SelectOption>
        </SelectOptGroup>
      </Select>
    </div>
    <div class="navbar-right">
      <Tooltip title="语音对话">
        <Button type="text" @click="$emit('voice')"><AudioOutlined /></Button>
      </Tooltip>
      <Tooltip :title="appStore.isDark ? '浅色模式' : '深色模式'">
        <Button type="text" @click="appStore.toggleTheme">
          <span v-if="appStore.isDark" style="font-size: 16px">☀️</span>
          <span v-else style="font-size: 16px">🌙</span>
        </Button>
      </Tooltip>
      <Tooltip title="全局设置">
        <Button type="text" @click="showSettings = true"><SettingOutlined /></Button>
      </Tooltip>
      <Dropdown>
        <a class="user-dropdown">
          <Avatar size="small" icon="user" style="background: #1677ff" />
          <span style="margin-left: 6px">用户</span>
        </a>
        <template #overlay>
          <Menu>
            <MenuItem key="profile" @click="router.push('/user/profile')">个人中心</MenuItem>
            <MenuItem key="favorites" @click="router.push('/user/favorites')">我的收藏</MenuItem>
            <MenuItem key="settings" @click="router.push('/user/settings')">偏好设置</MenuItem>
            <MenuDivider />
            <MenuItem key="admin" v-if="isAdmin" @click="router.push('/admin')">管理后台</MenuItem>
            <MenuItem key="logout" @click="handleLogout">退出登录</MenuItem>
          </Menu>
        </template>
      </Dropdown>
    </div>

    <Modal v-model:visible="showSettings" title="全局设置" footer null width="600">
      <ModelSettingsPanel />
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { message } from 'ant-design-vue'
import {
  MenuFoldOutlined, MenuUnfoldOutlined, AudioOutlined,
  SettingOutlined,
} from '@ant-design/icons-vue'
import ModelSettingsPanel from '@/components/ModelSettingsPanel.vue'

const router = useRouter()
const appStore = useAppStore()
const showSettings = ref(false)
const isAdmin = ref(localStorage.getItem('role') === 'admin')

function handleModelChange(val: string) {
  message.success(`已切换至 ${val}`)
}

function handleLogout() {
  localStorage.removeItem('token')
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
}
.navbar-left, .navbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.user-dropdown {
  display: flex;
  align-items: center;
  cursor: pointer;
}
</style>
