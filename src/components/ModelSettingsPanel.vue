<template>
  <div class="settings-panel">
    <div class="setting-section">
      <div class="setting-header">模型参数</div>
      <div class="setting-item">
        <div class="setting-label">温度 <span class="setting-value">{{ params.temperature }}</span></div>
        <a-slider v-model:value="params.temperature" :min="0" :max="2" :step="0.1" />
        <div class="setting-hint">较低的值使输出更确定，较高的值使输出更随机</div>
      </div>
      <div class="setting-item">
        <div class="setting-label">最大长度 <span class="setting-value">{{ params.maxTokens }}</span></div>
        <a-slider v-model:value="params.maxTokens" :min="256" :max="8192" :step="256" />
      </div>
      <div class="setting-item">
        <div class="setting-label">Top-P <span class="setting-value">{{ params.topP }}</span></div>
        <a-slider v-model:value="params.topP" :min="0" :max="1" :step="0.05" />
      </div>
      <a-button size="small" style="margin-top: 8px" @click="resetDefaults">重置默认</a-button>
    </div>

    <div class="setting-section">
      <div class="setting-header">系统提示词</div>
      <div class="prompt-select">
        <a-select
          v-model:value="selectedPromptId"
          style="width: 100%"
          placeholder="选择一个角色模板"
          @change="handlePromptChange"
        >
          <a-select-option v-for="p in chatStore.systemPrompts" :key="p.id" :value="p.id">{{ p.name }}</a-select-option>
        </a-select>
      </div>
      <textarea
        v-model="customPrompt"
        class="prompt-input"
        placeholder="自定义系统提示词，定义 AI 的角色和行为…"
        rows="4"
      />
      <div class="prompt-actions">
        <a-button size="small" @click="saveAsPrompt">保存为模板</a-button>
        <a-button size="small" danger @click="clearPrompt">清除</a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useChatStore } from '@/stores/chat'
import { saveSystemPrompt } from '@/api/chat'
import { message } from 'ant-design-vue'

const chatStore = useChatStore()

const params = ref({ temperature: 0.7, maxTokens: 4096, topP: 0.9 })
const selectedPromptId = ref<string | undefined>()
const customPrompt = ref('')

function resetDefaults() {
  params.value = { temperature: 0.7, maxTokens: 4096, topP: 0.9 }
  message.success('已重置')
}

function handlePromptChange(id: string) {
  const prompt = chatStore.systemPrompts.find((p) => p.id === id)
  if (prompt) {
    customPrompt.value = prompt.content
    chatStore.currentPrompt = prompt
  }
}

watch(customPrompt, (val) => {
  if (chatStore.currentPrompt) {
    chatStore.currentPrompt.content = val
  }
})

async function saveAsPrompt() {
  if (!customPrompt.value.trim()) return
  const name = prompt('模板名称：')
  if (!name) return
  await saveSystemPrompt({ name, content: customPrompt.value })
  await chatStore.loadPrompts()
  message.success('已保存')
}

function clearPrompt() {
  customPrompt.value = ''
  selectedPromptId.value = undefined
  chatStore.currentPrompt = null
}

onMounted(() => chatStore.loadPrompts())
</script>

<style scoped>
.settings-panel { padding: 0; }
.setting-section { margin-bottom: 24px; }
.setting-header { font-size: 13px; font-weight: 600; color: #1e293b; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #f1f5f9; }
.setting-item { margin-bottom: 16px; }
.setting-label { font-size: 13px; color: #475569; margin-bottom: 4px; display: flex; justify-content: space-between; }
.setting-value { color: #4f46e5; font-weight: 600; font-size: 13px; }
.setting-hint { font-size: 11px; color: #94a3b8; margin-top: 2px; }
.prompt-input {
  width: 100%; padding: 10px 12px; border: 1px solid #e2e8f0; border-radius: 10px;
  font-size: 13px; line-height: 1.5; font-family: inherit; color: #1e293b; outline: none; resize: vertical;
  transition: border-color 0.15s; margin-top: 8px;
}
.prompt-input:focus { border-color: #4f46e5; }
.prompt-actions { display: flex; gap: 8px; margin-top: 8px; }
</style>
