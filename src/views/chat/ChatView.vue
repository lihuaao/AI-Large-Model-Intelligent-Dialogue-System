<template>
  <div class="chat-layout">
    <div class="chat-messages" ref="containerRef" @scroll="handleScroll">
      <div v-if="chatStore.messages.length === 0" class="welcome">
        <div class="welcome-icon">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M24 4C12.954 4 4 12.954 4 24c0 5.52 2.235 10.516 5.852 14.148L8.5 43.5l6.148-1.852C18.28 44.765 23.276 47 28.796 47 39.842 47 48 38.046 48 27S39.842 4 28.796 4H24z" fill="url(#welcome-gradient)"/><circle cx="18" cy="22" r="2.5" fill="#fff"/><circle cx="28" cy="22" r="2.5" fill="#fff"/><path d="M16 30c0 0 3 4 8 4s8-4 8-4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><defs><linearGradient id="welcome-gradient" x1="4" y1="4" x2="48" y2="47" gradientUnits="userSpaceOnUse"><stop stop-color="#4f46e5"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs></svg>
        </div>
        <h2 class="welcome-title">你好！有什么我可以帮助你的？</h2>
        <p class="welcome-sub">基于 DeepSeek 大模型 · 智能对话</p>
        <div class="quick-actions">
          <button v-for="q in quickQuestions" :key="q" class="quick-btn" @click="handleQuickQuestion(q)">
            ⚡ {{ q }}
          </button>
        </div>
      </div>

      <template v-else>
        <div
          v-for="(msg, idx) in chatStore.messages"
          :key="msg.id"
          class="msg-row"
          :class="[msg.role, msg.status]"
          @mouseenter="hoveredId = msg.id"
          @mouseleave="hoveredId = null"
        >
          <div class="msg-avatar">
            <UserOutlined v-if="msg.role === 'user'" />
            <RobotOutlined v-else />
          </div>
          <div class="msg-body">
            <div class="msg-label">{{ msg.role === 'user' ? '你' : 'AI' }}</div>
            <div class="msg-content">
              <MessageContent v-if="msg.content" :content="msg.content" />
              <div v-else class="thinking"><a-spin size="small" /><span>思考中</span></div>
            </div>
            <div class="msg-footer">
              <span v-if="msg.role === 'assistant' && msg.status === 'streaming'" class="streaming-dot">
                <span class="dot"></span><span class="dot"></span><span class="dot"></span>
              </span>
              <span class="msg-time">{{ formatTime(msg.timestamp) }}</span>
              <div class="msg-actions" v-if="hoveredId === msg.id && msg.status === 'done'">
                <button @click="copyText(msg.content)" title="复制"><CopyOutlined /></button>
                <button v-if="msg.role === 'assistant'" @click="handleRegenerate(msg)" title="重新生成"><ReloadOutlined /></button>
                <button v-if="msg.role === 'user'" @click="handleEdit(msg)" title="编辑"><EditOutlined /></button>
                <button @click="chatStore.removeMessage(msg.id)" title="删除"><DeleteOutlined /></button>
              </div>
            </div>
          </div>
        </div>
      </template>
      <div ref="bottomRef" />
    </div>

    <div class="chat-input">
      <div v-if="chatStore.error" class="error-msg">
        <ExclamationCircleFilled /> {{ chatStore.error }}
        <button class="retry-btn" @click="chatStore.retryLast()">重试</button>
      </div>
      <div class="input-wrapper">
        <textarea
          v-model="inputText"
          :disabled="chatStore.loading"
          placeholder="输入消息，Enter 发送，Shift+Enter 换行"
          class="input-box"
          rows="1"
          @keydown.enter.prevent="handleSend"
          @input="autoResize"
          ref="textareaRef"
        />
        <div class="input-tools">
          <div class="tools-left">
            <button class="tool-btn" title="上传文件"><PaperClipOutlined /></button>
            <button class="tool-btn" title="语音输入"><麦克风Outlined /></button>
          </div>
          <div class="tools-right">
            <button v-if="chatStore.loading" class="stop-btn" @click="chatStore.clearMessages()">
              <CloseOutlined /> 停止
            </button>
            <button
              class="send-btn"
              :class="{ active: inputText.trim() && !chatStore.loading }"
              :disabled="!inputText.trim() || chatStore.loading"
              @click="handleSend"
            >
              <SendOutlined />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { useAppStore } from '@/stores/app'
import { useScroll } from '@/composables/useScroll'
import { createConversation } from '@/api/chat'
import MessageContent from '@/components/MessageContent.vue'
import {
  RobotOutlined, UserOutlined, CopyOutlined, ReloadOutlined,
  EditOutlined, DeleteOutlined, SendOutlined, CloseOutlined,
  PaperClipOutlined, ExclamationCircleFilled,
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'

const route = useRoute()
const router = useRouter()
const chatStore = useChatStore()
const appStore = useAppStore()

const containerRef = ref<HTMLDivElement | null>(null)
const bottomRef = ref<HTMLDivElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const hoveredId = ref<string | null>(null)
const inputText = ref('')

const { handleScroll, scrollOnNewContent } = useScroll(containerRef)

const quickQuestions = [
  '写一篇关于人工智能的文章',
  '解释量子计算的基本原理',
  '帮我调试一段 Python 代码',
  '分析这份销售数据',
]

watch(() => chatStore.messages.length, () => nextTick(scrollOnNewContent))
watch(() => chatStore.loading, (v) => { if (!v) nextTick(scrollOnNewContent) })

watch(() => route.params.id, (id) => {
  if (id && typeof id === 'string') {
    chatStore.loadConversation(id)
  } else {
    chatStore.clearMessages()
  }
}, { immediate: true })

function autoResize(e: Event) {
  const el = e.target as HTMLTextAreaElement
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 160) + 'px'
}

function handleSend() {
  const text = inputText.value.trim()
  if (!text || chatStore.loading) return
  inputText.value = ''
  if (textareaRef.value) textareaRef.value.style.height = 'auto'

  if (!appStore.currentConversationId) {
    createConversation({ title: text.slice(0, 30), model: appStore.currentModel }).then((conv) => {
      appStore.conversations.unshift(conv)
      appStore.setCurrentConversation(conv.id)
      localStorage.setItem('conversations', JSON.stringify(appStore.conversations))
      router.replace(`/chat/${conv.id}`)
      chatStore.sendMessage(text)
    })
    return
  }
  chatStore.sendMessage(text)
}

function handleQuickQuestion(q: string) {
  inputText.value = q
  handleSend()
}

function copyText(text: string) {
  navigator.clipboard.writeText(text)
  message.success('已复制')
}

function handleRegenerate(msg: any) {
  const idx = chatStore.messages.indexOf(msg)
  if (idx > 0) {
    chatStore.messages.splice(idx)
    const prevUser = [...chatStore.messages].reverse().find((m) => m.role === 'user')
    if (prevUser) chatStore.sendMessage(prevUser.content)
  }
}

function handleEdit(msg: any) {
  const newContent = prompt('编辑消息：', msg.content)
  if (newContent && newContent !== msg.content) {
    const idx = chatStore.messages.indexOf(msg)
    chatStore.messages.splice(idx)
    chatStore.sendMessage(newContent)
  }
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  chatStore.loadGroups()
  chatStore.loadPrompts()
})
</script>

<style scoped>
.chat-layout { display: flex; flex-direction: column; height: 100%; background: #fff; }

/* Messages area */
.chat-messages { flex: 1; overflow-y: auto; padding: 0; scroll-behavior: smooth; }

/* Welcome */
.welcome {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  height: 100%; text-align: center; padding: 40px;
}
.welcome-icon { margin-bottom: 20px; }
.welcome-title { font-size: 22px; font-weight: 600; color: #1e293b; margin-bottom: 8px; }
.welcome-sub { color: #94a3b8; font-size: 14px; margin-bottom: 28px; }
.quick-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.quick-btn {
  display: flex; align-items: center; gap: 6px; padding: 8px 16px; border: 1px solid #e2e8f0;
  border-radius: 20px; background: #fff; color: #475569; cursor: pointer; font-size: 13px;
  transition: all 0.15s; font-family: inherit;
}
.quick-btn:hover { border-color: #4f46e5; color: #4f46e5; background: #eef2ff; }

/* Message rows */
.msg-row { display: flex; gap: 14px; padding: 20px 32px; max-width: 860px; margin: 0 auto; width: 100%; }
.msg-row.user { flex-direction: row-reverse; }
.msg-avatar {
  width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; font-size: 16px; margin-top: 4px;
}
.msg-row.user .msg-avatar { background: #4f46e5; color: #fff; }
.msg-row.assistant .msg-avatar { background: #f1f5f9; color: #64748b; border: 1px solid #e2e8f0; }
.msg-body { max-width: 85%; min-width: 0; }
.msg-label { font-size: 13px; font-weight: 600; color: #1e293b; margin-bottom: 4px; }
.msg-row.user .msg-label { text-align: right; }
.msg-content {
  font-size: 14px; line-height: 1.7; color: #1e293b; padding: 12px 16px; border-radius: 16px;
}
.msg-row.user .msg-content {
  background: linear-gradient(135deg, #4f46e5, #6366f1); color: #fff; border-bottom-right-radius: 4px;
}
.msg-row.assistant .msg-content {
  background: #f8fafc; border: 1px solid #f1f5f9; border-bottom-left-radius: 4px;
}
.thinking { display: flex; align-items: center; gap: 10px; color: #94a3b8; }

/* Streaming dot animation */
.streaming-dot { display: inline-flex; gap: 3px; margin-right: 8px; }
.dot {
  width: 5px; height: 5px; border-radius: 50%; background: #4f46e5;
  animation: bounce 1.4s ease-in-out infinite both;
}
.dot:nth-child(1) { animation-delay: -0.32s; }
.dot:nth-child(2) { animation-delay: -0.16s; }
@keyframes bounce { 0%,80%,100% { transform: scale(0.6); } 40% { transform: scale(1); } }

.msg-footer { display: flex; align-items: center; gap: 8px; margin-top: 6px; position: relative; }
.msg-time { font-size: 11px; color: #94a3b8; }
.msg-actions {
  display: flex; gap: 2px; position: absolute; right: 0; top: 0;
  background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 2px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
.msg-actions button {
  width: 28px; height: 28px; border: none; background: transparent; border-radius: 6px;
  cursor: pointer; color: #64748b; font-size: 13px; display: flex; align-items: center; justify-content: center;
  transition: all 0.1s;
}
.msg-actions button:hover { background: #f1f5f9; color: #4f46e5; }

/* Input area */
.chat-input { padding: 0 32px 20px; max-width: 860px; margin: 0 auto; width: 100%; }
.error-msg {
  display: flex; align-items: center; gap: 8px; padding: 8px 14px; background: #fef2f2;
  border: 1px solid #fecaca; border-radius: 10px; color: #ef4444; font-size: 13px; margin-bottom: 10px;
}
.retry-btn {
  margin-left: auto; padding: 2px 10px; border: 1px solid #fecaca; border-radius: 6px;
  background: #fff; color: #ef4444; cursor: pointer; font-size: 12px; font-family: inherit;
}
.input-wrapper {
  background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 8px 12px 6px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04); transition: border-color 0.15s, box-shadow 0.15s;
}
.input-wrapper:focus-within { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79,70,229,0.1); }
.input-box {
  width: 100%; border: none; outline: none; resize: none; font-size: 14px; line-height: 1.5;
  font-family: inherit; color: #1e293b; background: transparent; max-height: 160px; padding: 4px 0;
}
.input-box::placeholder { color: #94a3b8; }
.input-tools {
  display: flex; align-items: center; justify-content: space-between; margin-top: 6px;
}
.tools-left, .tools-right { display: flex; align-items: center; gap: 2px; }
.tool-btn {
  width: 32px; height: 32px; border: none; background: transparent; border-radius: 8px;
  cursor: pointer; color: #94a3b8; font-size: 16px; display: flex; align-items: center; justify-content: center;
  transition: all 0.1s;
}
.tool-btn:hover { background: #f1f5f9; color: #64748b; }
.stop-btn {
  display: flex; align-items: center; gap: 4px; padding: 4px 12px; border: 1px solid #e2e8f0;
  border-radius: 8px; background: #fff; color: #ef4444; cursor: pointer; font-size: 12px; font-family: inherit;
  transition: all 0.1s;
}
.stop-btn:hover { background: #fef2f2; border-color: #fecaca; }
.send-btn {
  width: 36px; height: 36px; border: none; border-radius: 10px;
  background: #e2e8f0; color: #94a3b8; cursor: pointer; font-size: 16px;
  display: flex; align-items: center; justify-content: center; transition: all 0.15s; margin-left: 4px;
}
.send-btn.active { background: #4f46e5; color: #fff; }
.send-btn.active:hover { background: #4338ca; }
.send-btn:disabled { cursor: not-allowed; }
</style>
