<template>
  <div class="chat-view" ref="containerRef" @scroll="handleScroll">
    <div v-if="chatStore.messages.length === 0" class="welcome">
      <RobotOutlined style="font-size: 48px; color: #1677ff; margin-bottom: 16px" />
      <h2>有什么我可以帮助你的？</h2>
      <p style="color: #999">基于大模型智能对话 · 支持知识库问答</p>
      <div class="quick-actions">
        <Button v-for="q in quickQuestions" :key="q" type="dashed" @click="handleQuickQuestion(q)">{{ q }}</Button>
      </div>
    </div>

    <template v-else>
      <div
        v-for="(msg, idx) in chatStore.messages"
        :key="msg.id"
        class="message-row"
        :class="msg.role"
        @mouseenter="hoveredId = msg.id"
        @mouseleave="hoveredId = null"
      >
        <div class="avatar">
          <UserOutlined v-if="msg.role === 'user'" />
          <RobotOutlined v-else />
        </div>
        <div class="bubble">
          <div class="bubble-content">
            <MessageContent v-if="msg.content" :content="msg.content" />
            <div v-else class="thinking"><Spin size="small" /> 思考中…</div>
          </div>
          <div class="message-actions" v-if="hoveredId === msg.id && msg.status === 'done'">
            <Tooltip title="复制"><Button size="small" type="text" @click="copyText(msg.content)"><CopyOutlined /></Button></Tooltip>
            <Tooltip v-if="msg.role === 'assistant'" title="重新生成"><Button size="small" type="text" @click="handleRegenerate(msg)"><ReloadOutlined /></Button></Tooltip>
            <Tooltip v-if="msg.role === 'user'" title="编辑"><Button size="small" type="text" @click="handleEdit(msg)"><EditOutlined /></Button></Tooltip>
            <Tooltip title="删除"><Button size="small" type="text" @click="chatStore.removeMessage(msg.id)"><DeleteOutlined /></Button></Tooltip>
            <Tooltip title="点赞"><Button size="small" type="text" @click="feedback(msg, 'like')"><LikeOutlined :style="msg.feedback === 'like' ? { color: '#1677ff' } : {}" /></Button></Tooltip>
            <Tooltip title="点踩"><Button size="small" type="text" @click="feedback(msg, 'dislike')"><DislikeOutlined :style="msg.feedback === 'dislike' ? { color: '#ff4d4f' } : {}" /></Button></Tooltip>
            <Tooltip title="收藏"><Button size="small" type="text" @click="favorite(msg)"><StarOutlined /></Button></Tooltip>
          </div>
          <div class="message-meta">
            <span v-if="msg.tokens" style="margin-right: 8px">{{ msg.tokens }} tokens</span>
            <Tag v-if="msg.status === 'error'" color="error">发送失败</Tag>
            <Tag v-else-if="msg.status === 'streaming'" color="processing">生成中</Tag>
            <span>{{ formatTime(msg.timestamp) }}</span>
          </div>

          <div v-if="msg.references?.length" class="references">
            <Divider style="margin: 8px 0" />
            <div class="ref-title">📎 引用文档</div>
            <div v-for="ref in msg.references" :key="ref.id" class="ref-card">
              <div class="ref-name">{{ ref.documentName }}</div>
              <div class="ref-content">{{ ref.content.slice(0, 200) }}…</div>
              <div class="ref-score">相似度: {{ (ref.score * 100).toFixed(1) }}%</div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div ref="bottomRef" />
  </div>

  <div class="input-area">
    <ChatInput
      :loading="chatStore.loading"
      :disabled="chatStore.loading"
      :show-stop="chatStore.loading"
      :error="chatStore.error"
      v-model:text="inputText"
      @send="handleSend"
      @stop="chatStore.cancelRequest()"
      @retry="chatStore.retryLast()"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { useAppStore } from '@/stores/app'
import { useScroll } from '@/composables/useScroll'
import * as userApi from '@/api/user'
import * as chatApi from '@/api/chat'
import MessageContent from '@/components/MessageContent.vue'
import ChatInput from '@/components/ChatInput.vue'
import { message } from 'ant-design-vue'
import {
  RobotOutlined, UserOutlined, CopyOutlined, ReloadOutlined,
  EditOutlined, DeleteOutlined, LikeOutlined, DislikeOutlined, StarOutlined,
} from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()
const chatStore = useChatStore()
const appStore = useAppStore()

const containerRef = ref<HTMLDivElement | null>(null)
const bottomRef = ref<HTMLDivElement | null>(null)
const hoveredId = ref<string | null>(null)
const inputText = ref('')

const { handleScroll, scrollOnNewContent } = useScroll(containerRef)

const quickQuestions = ['写一篇关于AI的文章', '解释量子计算', '帮我调试这段代码', '数据分析报告']

watch(() => chatStore.messages.length, () => nextTick(scrollOnNewContent))
watch(() => chatStore.loading, (v) => { if (!v) nextTick(scrollOnNewContent) })

watch(() => route.params.id, (id) => {
  if (id && typeof id === 'string') {
    chatStore.loadConversation(id)
  } else {
    chatStore.clearMessages()
  }
}, { immediate: true })

function handleSend(content: string) {
  chatStore.sendMessage(content)
}

function handleQuickQuestion(q: string) {
  inputText.value = q
  chatStore.sendMessage(q)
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
    chatStore.replaceLastUserMessage(newContent)
    chatStore.sendMessage(newContent)
  }
}

async function feedback(msg: any, type: 'like' | 'dislike') {
  msg.feedback = msg.feedback === type ? null : type
  await chatApi.sendFeedback(msg.id, type)
}

async function favorite(msg: any) {
  await userApi.toggleFavorite(msg.id)
  message.success('已收藏')
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  chatStore.loadGroups()
})
</script>

<style scoped>
.chat-view {
  flex: 1;
  overflow-y: auto;
  padding: 0;
}
.welcome {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  height: 100%; text-align: center;
}
.quick-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-top: 16px; }
.message-row {
  display: flex; gap: 12px; padding: 16px 24px; transition: background 0.15s;
}
.message-row:hover { background: rgba(0, 0, 0, 0.02); }
.message-row.user { flex-direction: row-reverse; }
.avatar {
  width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; font-size: 18px;
}
.message-row.user .avatar { background: #1677ff; color: #fff; }
.message-row.assistant .avatar { background: #52c41a; color: #fff; }
.bubble { max-width: 75%; min-width: 0; }
.message-row.user .bubble {
  background: #1677ff; color: #fff; border-radius: 18px 18px 4px 18px; padding: 10px 16px;
}
.message-row.assistant .bubble {
  background: #f5f5f5; border-radius: 18px 18px 18px 4px; padding: 10px 16px;
}
.bubble-content { font-size: 14px; line-height: 1.6; }
.thinking { display: flex; align-items: center; gap: 8px; color: #999; }
.message-actions {
  display: flex; gap: 2px; margin-top: 6px; opacity: 0.7;
}
.message-meta {
  display: flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 11px; opacity: 0.5;
}
.message-row.user .message-meta { justify-content: flex-end; }
.references { margin-top: 8px; }
.ref-title { font-size: 12px; font-weight: 600; margin-bottom: 6px; }
.ref-card {
  background: #fafafa; border: 1px solid #f0f0f0; border-radius: 6px; padding: 8px;
  margin-bottom: 6px; font-size: 12px;
}
.ref-name { font-weight: 600; margin-bottom: 4px; }
.ref-content { color: #666; margin-bottom: 4px; }
.ref-score { color: #1677ff; }
.input-area {
  border-top: 1px solid #f0f0f0; background: #fff; padding: 12px 24px 20px;
}
</style>
