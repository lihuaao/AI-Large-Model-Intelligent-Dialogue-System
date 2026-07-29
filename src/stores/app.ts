import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ThemeMode, ModelConfig, Conversation } from '@/types/chat'

export const useAppStore = defineStore('app', () => {
  const theme = ref<ThemeMode>((localStorage.getItem('theme') as ThemeMode) || 'light')
  const sidebarCollapsed = ref(false)
  const currentModel = ref<string>('openmodel:deepseek-v4-flash')
  const models = ref<ModelConfig[]>([])
  const conversations = ref<Conversation[]>([])
  const currentConversationId = ref<string | null>(null)

  const isDark = computed(() => theme.value === 'dark')

  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme', theme.value)
    document.documentElement.setAttribute('data-theme', theme.value)
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setCurrentModel(model: string) {
    currentModel.value = model
  }

  function setConversations(list: Conversation[]) {
    conversations.value = list
  }

  function setCurrentConversation(id: string | null) {
    currentConversationId.value = id
  }

  return {
    theme,
    sidebarCollapsed,
    currentModel,
    models,
    conversations,
    currentConversationId,
    isDark,
    toggleTheme,
    toggleSidebar,
    setCurrentModel,
    setConversations,
    setCurrentConversation,
  }
})
