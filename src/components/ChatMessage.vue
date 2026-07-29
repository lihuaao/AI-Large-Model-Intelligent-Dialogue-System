<template>
  <div class="chat-message" :class="[message.role, message.status]">
    <div class="avatar">
      <UserOutlined v-if="message.role === 'user'" />
      <RobotOutlined v-else />
    </div>
    <div class="bubble">
      <div class="role-label">
        {{ message.role === 'user' ? '你' : 'AI' }}
      </div>
      <div class="content">
        <MessageContent v-if="message.content" :content="message.content" />
        <div v-else class="thinking">
          <a-spin size="small" />
          <span>思考中…</span>
        </div>
      </div>
      <div class="meta">
        <a-tag v-if="message.status === 'error'" color="error" size="small">发送失败</a-tag>
        <a-tag v-else-if="message.status === 'streaming'" color="processing" size="small">生成中</a-tag>
        <a-tag v-else-if="message.status === 'sending'" color="warning" size="small">发送中</a-tag>
        <span class="time">{{ formatTime(message.timestamp) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Message } from '@/types/chat'
import MessageContent from './MessageContent.vue'
import { UserOutlined, RobotOutlined } from '@ant-design/icons-vue'

defineProps<{
  message: Message
}>()

function formatTime(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.chat-message {
  display: flex;
  gap: 12px;
  padding: 16px 24px;
  transition: background 0.2s;
}
.chat-message.user {
  flex-direction: row-reverse;
}
.chat-message:hover {
  background: rgba(0, 0, 0, 0.02);
}
.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}
.chat-message.user .avatar {
  background: #1677ff;
  color: #fff;
}
.chat-message.assistant .avatar {
  background: #52c41a;
  color: #fff;
}
.bubble {
  max-width: 75%;
  min-width: 0;
}
.chat-message.user .bubble {
  background: #1677ff;
  color: #fff;
  border-radius: 18px 18px 4px 18px;
  padding: 10px 16px;
}
.chat-message.assistant .bubble {
  background: #f5f5f5;
  border-radius: 18px 18px 18px 4px;
  padding: 10px 16px;
}
.role-label {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 4px;
  opacity: 0.7;
}
.chat-message.user .role-label {
  text-align: right;
}
.content {
  font-size: 14px;
  line-height: 1.6;
}
.meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  font-size: 11px;
  opacity: 0.5;
}
.chat-message.user .meta {
  justify-content: flex-end;
}
.time {
  white-space: nowrap;
}
.thinking {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #999;
  font-size: 14px;
}
</style>
