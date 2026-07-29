import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Message, Conversation, ConversationGroup, ModelConfig, SystemPrompt } from '@/types/chat'
import * as chatApi from '@/api/chat'
import { useAppStore } from './app'

export const useChatStore = defineStore('chat', () => {
  const messages = ref<Message[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const abortController = ref<AbortController | null>(null)
  const groups = ref<ConversationGroup[]>([])
  const systemPrompts = ref<SystemPrompt[]>([])
  const currentPrompt = ref<SystemPrompt | null>(null)

  const appStore = useAppStore()

  const contextMessages = computed(() =>
    messages.value
      .filter((m) => m.status === 'done')
      .map((m) => ({ role: m.role, content: m.content })),
  )

  function addMessage(msg: Partial<Message>): Message {
    const full: Message = {
      id: crypto.randomUUID(),
      conversationId: appStore.currentConversationId || '',
      role: 'assistant',
      content: '',
      status: 'sending',
      timestamp: Date.now(),
      ...msg,
    }
    messages.value.push(full)
    return full
  }

  function updateMessage(id: string, patch: Partial<Message>) {
    const idx = messages.value.findIndex((m) => m.id === id)
    if (idx !== -1) {
      messages.value[idx] = { ...messages.value[idx], ...patch }
    }
  }

  function removeMessage(id: string) {
    messages.value = messages.value.filter((m) => m.id !== id)
  }

  function replaceLastUserMessage(content: string) {
    const lastUser = [...messages.value].reverse().find((m) => m.role === 'user')
    if (lastUser) {
      lastUser.content = content
      const afterIdx = messages.value.indexOf(lastUser) + 1
      messages.value.splice(afterIdx)
    }
  }

  let lastSendTime = 0

  async function sendMessage(content: string, attachment?: { type: 'image' | 'file'; url: string }) {
    const now = Date.now()
    if (now - lastSendTime < 500) return
    lastSendTime = now
    if (!content.trim() && !attachment) return
    if (loading.value) return

    error.value = null
    loading.value = true

    const userMsg = addMessage({ role: 'user', content: content.trim(), status: 'done' })
    if (attachment) {
      userMsg.attachments = [{
        ...attachment,
        id: crypto.randomUUID(),
        name: attachment.type === 'image' ? '图片' : '文件',
      }]
    }

    const assistantMsg = addMessage({ role: 'assistant', content: '', status: 'streaming' })

    const controller = new AbortController()
    abortController.value = controller

    let fullContent = ''
    const history = contextMessages.value.slice(-20)

    try {
      const stream = chatApi.streamChat(
        appStore.currentConversationId || 'new',
        {
          model: appStore.currentModel,
          messages: [
            ...(currentPrompt.value ? [{ role: 'system' as const, content: currentPrompt.value.content }] : []),
            ...history,
            { role: 'user' as const, content: content.trim() },
          ],
        },
        controller.signal,
      )

      for await (const chunk of stream) {
        const delta = chunk.choices?.[0]?.delta?.content
        if (delta) {
          fullContent += delta
          updateMessage(assistantMsg.id, { content: fullContent })
        }
        if (chunk.choices?.[0]?.finish_reason === 'stop') break
      }

      updateMessage(assistantMsg.id, { content: fullContent, status: 'done' })
    } catch (err: any) {
      if (err.name === 'AbortError') {
        updateMessage(assistantMsg.id, { content: fullContent || '（已中断）', status: 'done' })
        return
      }
      error.value = err.message || '网络异常'
      if (fullContent) {
        updateMessage(assistantMsg.id, { content: fullContent, status: 'done' })
      } else {
        updateMessage(assistantMsg.id, { content: error.value!, status: 'error' })
      }
    } finally {
      loading.value = false
      abortController.value = null
    }
  }

  function cancelRequest() {
    abortController.value?.abort()
    abortController.value = null
  }

  function clearMessages() {
    cancelRequest()
    messages.value = []
  }

  function retryLast() {
    const lastUser = [...messages.value].reverse().find((m) => m.role === 'user' && m.status === 'done')
    if (lastUser) {
      const lastAssistant = [...messages.value].reverse().find((m) => m.role === 'assistant' && m.status === 'error')
      if (lastAssistant) removeMessage(lastAssistant.id)
      sendMessage(lastUser.content)
    }
  }

  async function loadConversation(id: string) {
    try {
      const conv = await chatApi.fetchConversation(id)
      messages.value = conv.messages || []
      appStore.setCurrentConversation(id)
    } catch (e: any) {
      error.value = e.message
    }
  }

  async function loadGroups() {
    groups.value = await chatApi.fetchGroups()
  }

  async function loadPrompts() {
    systemPrompts.value = await chatApi.fetchSystemPrompts()
  }

  return {
    messages, loading, error, groups, systemPrompts, currentPrompt,
    contextMessages,
    addMessage, updateMessage, removeMessage, replaceLastUserMessage,
    sendMessage, cancelRequest, clearMessages, retryLast,
    loadConversation, loadGroups, loadPrompts,
  }
})
