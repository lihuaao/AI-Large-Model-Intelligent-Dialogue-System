import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Message, ConversationGroup, SystemPrompt } from '@/types/chat'
import { streamChat, fetchConversations, createConversation, updateConversation } from '@/api/chat'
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
    messages.value.filter((m) => m.status === 'done').map((m) => ({ role: m.role, content: m.content })),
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

    const convId = appStore.currentConversationId
    if (convId) {
      fetchConversations().then((convs) => {
        const conv = convs.find((c) => c.id === convId)
        if (conv) {
          conv.messages = messages.value
          conv.updatedAt = Date.now()
          if (!conv.title && full.role === 'user') {
            conv.title = full.content.slice(0, 30) + '…'
          }
          localStorage.setItem('conversations', JSON.stringify(convs))
        }
      })
    }
    return full
  }

  function updateMessage(id: string, patch: Partial<Message>) {
    const idx = messages.value.findIndex((m) => m.id === id)
    if (idx !== -1) messages.value[idx] = { ...messages.value[idx], ...patch }
  }

  function removeMessage(id: string) {
    messages.value = messages.value.filter((m) => m.id !== id)
  }

  function clearMessages() {
    abortController.value?.abort()
    abortController.value = null
    messages.value = []
  }

  let lastSendTime = 0

  async function sendMessage(content: string) {
    const now = Date.now()
    if (now - lastSendTime < 500) return
    lastSendTime = now
    if (!content.trim()) return
    if (loading.value) return

    error.value = null
    loading.value = true

    const userMsg = addMessage({ role: 'user', content: content.trim(), status: 'done' })
    const assistantMsg = addMessage({ role: 'assistant', content: '', status: 'streaming' })

    const controller = new AbortController()
    abortController.value = controller

    let fullContent = ''
    const history = contextMessages.value.slice(-20)

    try {
      const stream = streamChat(
        [
          ...(currentPrompt.value ? [{ role: 'system' as const, content: currentPrompt.value.content }] : []),
          ...history,
          { role: 'user' as const, content: content.trim() },
        ],
        controller.signal,
        { model: appStore.currentModel },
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
      updateMessage(assistantMsg.id, { content: fullContent || error.value!, status: fullContent ? 'done' : 'error' })
    } finally {
      loading.value = false
      abortController.value = null
    }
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
    const convs = await fetchConversations()
    const conv = convs.find((c) => c.id === id)
    if (conv) {
      messages.value = conv.messages || []
      appStore.setCurrentConversation(id)
    }
  }

  async function loadGroups() {
    const { fetchGroups } = await import('@/api/chat')
    groups.value = await fetchGroups()
  }

  async function loadPrompts() {
    const { fetchSystemPrompts } = await import('@/api/chat')
    systemPrompts.value = await fetchSystemPrompts()
  }

  return {
    messages, loading, error, groups, systemPrompts, currentPrompt,
    addMessage, updateMessage, removeMessage, clearMessages,
    sendMessage, retryLast, loadConversation, loadGroups, loadPrompts,
  }
})
