<template>
  <a-layout class="app-layout">
    <a-layout-header class="app-header">
      <div class="header-left">
        <RobotOutlined style="font-size: 22px; margin-right: 10px" />
        <span class="header-title">AI 智能对话</span>
      </div>
      <div class="header-right">
        <a-tooltip title="清空对话">
          <a-button size="small" type="text" @click="handleClear">
            <template #icon><ClearOutlined /></template>
          </a-button>
        </a-tooltip>
      </div>
    </a-layout-header>

    <a-layout-content class="chat-content" ref="contentRef" @scroll="handleScroll">
      <div v-if="messages.length === 0" class="welcome">
        <RobotOutlined style="font-size: 48px; color: #1677ff; margin-bottom: 16px" />
        <h2>有什么我可以帮助你的？</h2>
        <p style="color: #999; font-size: 14px">基于 DeepSeek 大模型，智能对话</p>
      </div>

      <a-spin v-else-if="!messages.length && loading" spinning style="margin: 40px auto; display: block" />

      <template v-else>
        <ChatMessage
          v-for="msg in messages"
          :key="msg.id"
          :message="msg"
        />
        <div ref="bottomRef" />
      </template>
    </a-layout-content>

    <a-layout-footer class="chat-footer">
      <ChatInput
        :loading="loading"
        :disabled="loading"
        :show-stop="loading"
        :error="error"
        @send="handleSend"
        @stop="handleStop"
        @retry="handleRetry"
      />
    </a-layout-footer>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { RobotOutlined, ClearOutlined } from '@ant-design/icons-vue'
import { useChat } from '@/composables/useChat'
import { useScroll } from '@/composables/useScroll'
import ChatMessage from '@/components/ChatMessage.vue'
import ChatInput from '@/components/ChatInput.vue'

const { messages, loading, error, sendMessage, cancelRequest, clearMessages, retryLast } = useChat()

const contentRef = ref<HTMLElement | null>(null)
const bottomRef = ref<HTMLElement | null>(null)

const { handleScroll, scrollOnNewContent } = useScroll(contentRef)

watch(
  () => messages.value.length,
  () => {
    nextTick(scrollOnNewContent)
  },
)

watch(loading, (val) => {
  if (!val) {
    nextTick(scrollOnNewContent)
  }
})

function handleSend(content: string) {
  sendMessage(content)
}

function handleStop() {
  cancelRequest()
}

function handleClear() {
  clearMessages()
}

function handleRetry() {
  retryLast()
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
html, body, #app {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
</style>

<style scoped>
.app-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f9f9f9;
}
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  padding: 0 24px;
  height: 56px;
  line-height: 56px;
  border-bottom: 1px solid #f0f0f0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}
.header-left {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
}
.header-title {
  background: linear-gradient(135deg, #1677ff, #52c41a);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.chat-content {
  flex: 1;
  overflow-y: auto;
  padding: 0;
  background: #fff;
}
.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #333;
}
.chat-footer {
  padding: 0;
  background: #fff;
}
</style>
