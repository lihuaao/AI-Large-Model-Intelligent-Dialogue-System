<template>
  <header class="navbar">
    <div class="navbar-left">
      <button class="sidebar-toggle" @click="appStore.toggleSidebar">
        <MenuFoldOutlined v-if="appStore.sidebarCollapsed" />
        <MenuUnfoldOutlined v-else />
      </button>
      <div class="brand">
        <div class="brand-icon">AI</div>
        <span class="brand-name">智能对话</span>
      </div>
      <div class="model-selector">
        <CaretDownOutlined class="model-icon" />
        <select v-model="appStore.currentModel" class="model-select" @change="handleModelChange">
          <option value="sensenova:deepseek-v4-flash">SenseNova DeepSeek V4 Flash</option>
          <option value="openmodel:deepseek-v4-flash">OpenModel DeepSeek V4 Flash</option>
        </select>
      </div>
    </div>
    <div class="navbar-right">
      <button class="icon-btn" @click="showSettings = true" title="模型参数">
        <SlidersOutlined />
      </button>
      <button class="icon-btn" @click="appStore.toggleTheme" title="切换主题">
        <span v-if="appStore.isDark">☀️</span>
        <span v-else>🌙</span>
      </button>
      <a-button type="primary" shape="round" size="small" style="margin-left: 4px">登录</a-button>
    </div>

    <a-drawer v-model:open="showSettings" title="模型参数" placement="right" width="380">
      <ModelSettingsPanel />
    </a-drawer>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '@/stores/app'
import { message } from 'ant-design-vue'
import {
  MenuFoldOutlined, MenuUnfoldOutlined, CaretDownOutlined, SlidersOutlined,
} from '@ant-design/icons-vue'
import ModelSettingsPanel from '@/components/ModelSettingsPanel.vue'

const appStore = useAppStore()
const showSettings = ref(false)

function handleModelChange() {
  message.success({ content: '模型已切换', key: 'model' })
}
</script>

<style scoped>
.navbar {
  height: 60px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px; background: #fff;
  border-bottom: 1px solid #e9edf4;
  flex-shrink: 0;
}
.navbar-left { display: flex; align-items: center; gap: 12px; }
.sidebar-toggle {
  width: 34px; height: 34px; border: none; background: transparent;
  border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center;
  font-size: 16px; color: #64748b; transition: all 0.15s;
}
.sidebar-toggle:hover { background: #f1f5f9; color: #334155; }
.brand { display: flex; align-items: center; gap: 8px; }
.brand-icon {
  width: 32px; height: 32px; border-radius: 10px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: #fff; font-weight: 700; font-size: 14px;
  display: flex; align-items: center; justify-content: center;
}
.brand-name { font-weight: 600; font-size: 16px; color: #1e293b; }
.model-selector {
  display: flex; align-items: center; gap: 6px;
  background: #f1f5f9; border-radius: 8px; padding: 4px 10px;
  border: 1px solid #e2e8f0;
}
.model-icon { font-size: 12px; color: #94a3b8; }
.model-select {
  border: none; background: transparent; font-size: 13px; color: #334155;
  outline: none; cursor: pointer; padding: 2px 0;
  font-family: inherit;
}
.navbar-right { display: flex; align-items: center; gap: 4px; }
.icon-btn {
  width: 34px; height: 34px; border: none; background: transparent;
  border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center;
  font-size: 16px; color: #64748b; transition: all 0.15s;
}
.icon-btn:hover { background: #f1f5f9; color: #4f46e5; }
</style>
