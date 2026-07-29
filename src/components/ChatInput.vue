<template>
  <div class="chat-input-wrapper">
    <div class="chat-input-inner">
      <a-textarea
        ref="textareaRef"
        v-model:value="text"
        :placeholder="disabled ? '正在等待回复…' : '输入消息，Enter 发送，Shift+Enter 换行'"
        :disabled="disabled"
        :auto-size="{ minRows: 1, maxRows: 6 }"
        class="chat-textarea"
        @press-enter="handleSend"
        @keydown.enter.prevent="handleSend"
      />
      <div class="actions">
        <a-button
          v-if="showStop"
          type="default"
          danger
          size="small"
          class="stop-btn"
          @click="$emit('stop')"
        >
          <template #icon><CloseOutlined /></template>
          中断
        </a-button>
        <a-button
          type="primary"
          size="small"
          class="send-btn"
          :loading="loading"
          :disabled="!text.trim() || disabled"
          @click="handleSend"
        >
          <template #icon><SendOutlined /></template>
          发送
        </a-button>
      </div>
    </div>
    <div v-if="error" class="error-bar">
      <ExclamationCircleOutlined style="margin-right: 6px" />
      {{ error }}
      <a-button type="link" size="small" @click="$emit('retry')">重试</a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SendOutlined, CloseOutlined, ExclamationCircleOutlined } from '@ant-design/icons-vue'

const props = defineProps<{
  loading: boolean
  disabled: boolean
  showStop: boolean
  error: string | null
}>()

const emit = defineEmits<{
  send: [content: string]
  stop: []
  retry: []
}>()

const text = ref('')

function handleSend() {
  if (!text.value.trim() || props.disabled) return
  emit('send', text.value.trim())
  text.value = ''
}
</script>

<style scoped>
.chat-input-wrapper {
  border-top: 1px solid #f0f0f0;
  background: #fff;
  padding: 12px 24px 20px;
}
.chat-input-inner {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}
.chat-textarea {
  flex: 1;
  resize: none;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 14px;
  line-height: 1.5;
}
.actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
  padding-bottom: 2px;
}
.send-btn,
.stop-btn {
  border-radius: 8px;
}
.error-bar {
  display: flex;
  align-items: center;
  margin-top: 8px;
  padding: 6px 12px;
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 8px;
  color: #ff4d4f;
  font-size: 13px;
}
</style>
