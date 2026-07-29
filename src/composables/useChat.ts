import { ref, computed } from 'vue'
import { streamChat } from '@/api/chat'
import type { Message, Role, ChatCompletionRequest } from '@/types/chat'

const DEFAULT_SYSTEM_PROMPT = '你是一个有用的 AI 助手，请用中文回答。'
const MAX_HISTORY = 20

export function useChat() {
  const messages = ref<Message[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const abortController = ref<AbortController | null>(null)

  const contextMessages = computed(() =>
    messages.value.filter((m) => m.status === 'done').map((m) => ({ role: m.role, content: m.content })),
  )

  function addMessage(role: Role, content: string, status: Message['status'] = 'done'): Message {
    const msg: Message = {
      id: crypto.randomUUID(),
      conversationId: '',
      role,
      content,
      status,
      timestamp: Date.now(),
    }
    messages.value.push(msg)
    return msg
  }

  function updateMessage(id: string, patch: Partial<Message>) {
    const idx = messages.value.findIndex((m) => m.id === id)
    if (idx !== -1) messages.value[idx] = { ...messages.value[idx], ...patch }
  }

  function buildRequest(): ChatCompletionRequest {
    const msgs = [...contextMessages.value]
    if (!msgs.some((m) => m.role === 'system')) {
      msgs.unshift({ role: 'system', content: DEFAULT_SYSTEM_PROMPT })
    }
    if (msgs.length > MAX_HISTORY + 1) {
      const systemMsg = msgs[0].role === 'system' ? msgs[0] : null
      let trimmed = systemMsg ? msgs.slice(1) : msgs
      trimmed = trimmed.slice(-MAX_HISTORY)
      msgs.length = 0
      if (systemMsg) msgs.push(systemMsg)
      msgs.push(...trimmed)
    }
    return { model: 'openmodel:deepseek-v4-flash', messages: msgs, stream: true, temperature: 0.7, max_tokens: 4096 }
  }

  let lastSendTime = 0
  const DEBOUNCE_MS = 500

  async function sendMessage(content: string) {
    const now = Date.now()
    if (now - lastSendTime < DEBOUNCE_MS) return
    lastSendTime = now
    if (!content.trim() || loading.value) return

    error.value = null
    loading.value = true

    addMessage('user', content.trim(), 'done')
    const assistantMsg = addMessage('assistant', '', 'streaming')

    const controller = new AbortController()
    abortController.value = controller

    let fullContent = ''
    const request = buildRequest()

    try {
      for await (const chunk of streamChat(request.messages, controller.signal)) {
        const delta = chunk.choices?.[0]?.delta?.content
        if (delta) fullContent += delta
        updateMessage(assistantMsg.id, { content: fullContent })
        if (chunk.choices?.[0]?.finish_reason === 'stop') break
      }
      updateMessage(assistantMsg.id, { content: fullContent, status: 'done' })
    } catch (err: any) {
      if (err.name === 'AbortError' || err instanceof DOMException) {
        updateMessage(assistantMsg.id, { content: fullContent || '（已中断）', status: 'done' })
        return
      }
      error.value = err.message || '网络异常，请稍后重试'
      updateMessage(assistantMsg.id, { content: fullContent || error.value!, status: fullContent ? 'done' : 'error' })
    } finally {
      loading.value = false
      abortController.value = null
    }
  }

  function cancelRequest() { abortController.value?.abort(); abortController.value = null }
  function clearMessages() { cancelRequest(); messages.value = []; error.value = null }

  function retryLast() {
    const lastUserMsg = [...messages.value].reverse().find((m) => m.role === 'user')
    if (!lastUserMsg) return
    const lastAssistantMsg = [...messages.value].reverse().find((m) => m.role === 'assistant' && m.status === 'error')
    if (lastAssistantMsg) messages.value = messages.value.filter((m) => m.id !== lastAssistantMsg.id)
    sendMessage(lastUserMsg.content)
  }

  return { messages, loading, error, sendMessage, cancelRequest, clearMessages, retryLast }
}
