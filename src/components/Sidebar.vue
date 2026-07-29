<template>
  <aside class="sidebar" :class="{ collapsed: appStore.sidebarCollapsed }">
    <div class="sidebar-inner">
      <button class="new-chat-btn" @click="handleNewChat">
        <PlusOutlined />
        <span v-if="!appStore.sidebarCollapsed">新建对话</span>
      </button>

      <div v-if="!appStore.sidebarCollapsed" class="sidebar-search">
        <SearchOutlined class="search-icon" />
        <input v-model="searchText" placeholder="搜索会话…" class="search-input" />
      </div>

      <div v-if="!appStore.sidebarCollapsed" class="sidebar-section">
        <div class="section-title">分组</div>
        <div class="group-list">
          <div
            v-for="g in groups"
            :key="g.id"
            class="group-item"
            :class="{ active: currentGroup === g.id }"
            @click="currentGroup = currentGroup === g.id ? null : g.id"
          >
            <span>{{ g.name }}</span>
          </div>
        </div>
      </div>

      <div class="sidebar-conversations">
        <div v-if="!appStore.sidebarCollapsed" class="section-title">会话</div>
        <div class="conv-list">
          <div
            v-for="conv in filteredConversations"
            :key="conv.id"
            class="conv-item"
            :class="{ active: conv.id === appStore.currentConversationId }"
            @click="handleSelect(conv.id)"
          >
            <div class="conv-icon">
              <MessageOutlined />
            </div>
            <div v-if="!appStore.sidebarCollapsed" class="conv-info">
              <div class="conv-title">{{ conv.title || '新对话' }}</div>
              <div class="conv-date">{{ dayjs(conv.updatedAt).format('MM/DD HH:mm') }}</div>
            </div>
            <div v-if="!appStore.sidebarCollapsed" class="conv-actions" @click.stop>
              <a-dropdown>
                <EllipsisOutlined class="conv-more" />
                <template #overlay>
                  <a-menu @click="(e: any) => handleItemAction(e.key, conv)">
                    <a-menu-item key="rename">重命名</a-menu-item>
                    <a-menu-item key="pin">{{ conv.pinned ? '取消置顶' : '置顶' }}</a-menu-item>
                    <a-menu-item key="export">导出</a-menu-item>
                    <a-menu-divider />
                    <a-menu-item key="delete" danger>删除</a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </div>
          </div>
          <div v-if="!filteredConversations.length && !appStore.sidebarCollapsed" class="empty-list">
            暂无会话
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { createConversation, deleteConversation, updateConversation, fetchConversations, fetchGroups } from '@/api/chat'
import dayjs from 'dayjs'
import {
  PlusOutlined, SearchOutlined, MessageOutlined, EllipsisOutlined,
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const searchText = ref('')
const currentGroup = ref<string | null>(null)
const groups = ref<{ id: string; name: string }[]>([])

const filteredConversations = computed(() => {
  let list = [...appStore.conversations]
  if (searchText.value) {
    list = list.filter((c) => c.title?.toLowerCase().includes(searchText.value.toLowerCase()))
  }
  list.sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || (b.updatedAt - a.updatedAt))
  return list
})

async function handleNewChat() {
  const conv = await createConversation({ title: '新对话', model: appStore.currentModel })
  appStore.conversations.unshift(conv)
  appStore.setCurrentConversation(conv.id)
  saveToStorage()
  router.push(`/chat/${conv.id}`)
}

function handleSelect(id: string) {
  if (route.params.id !== id) {
    appStore.setCurrentConversation(id)
    router.push(`/chat/${id}`)
  }
}

async function handleItemAction(key: string, conv: any) {
  if (key === 'rename') {
    const name = prompt('重命名：', conv.title)
    if (name && name !== conv.title) {
      conv.title = name
      await updateConversation(conv.id, { title: name })
      saveToStorage()
    }
  } else if (key === 'pin') {
    conv.pinned = !conv.pinned
    await updateConversation(conv.id, { pinned: conv.pinned })
    saveToStorage()
  } else if (key === 'delete') {
    appStore.conversations = appStore.conversations.filter((c) => c.id !== conv.id)
    await deleteConversation(conv.id)
    saveToStorage()
    message.success('已删除')
    if (appStore.currentConversationId === conv.id) {
      router.push('/chat')
    }
  } else if (key === 'export') {
    const { exportConversation } = await import('@/api/chat')
    const blob = await exportConversation(conv.id, 'markdown')
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `${conv.title || '对话'}.md`; a.click()
    URL.revokeObjectURL(url)
  }
}

function saveToStorage() {
  localStorage.setItem('conversations', JSON.stringify(appStore.conversations))
}

onMounted(async () => {
  appStore.setConversations(await fetchConversations())
  groups.value = await fetchGroups()
})
</script>

<style scoped>
.sidebar {
  width: 300px; background: #fff; display: flex; flex-direction: column;
  border-right: 1px solid #e9edf4; transition: width 0.2s; overflow: hidden;
  flex-shrink: 0;
}
.sidebar.collapsed { width: 64px; }
.sidebar-inner { display: flex; flex-direction: column; height: 100%; padding: 12px; }
.new-chat-btn {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  width: 100%; padding: 10px; border: none; border-radius: 12px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: #fff; font-size: 14px; font-weight: 500; cursor: pointer; transition: opacity 0.15s;
  font-family: inherit; margin-bottom: 12px;
}
.new-chat-btn:hover { opacity: 0.9; }
.sidebar-search { position: relative; margin-bottom: 12px; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: 14px; }
.search-input {
  width: 100%; padding: 8px 12px 8px 36px; border: 1px solid #e2e8f0;
  border-radius: 10px; font-size: 13px; outline: none; transition: border-color 0.15s;
  font-family: inherit; background: #f8fafc;
}
.search-input:focus { border-color: #4f46e5; background: #fff; }
.sidebar-section { margin-bottom: 12px; }
.section-title { font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; padding: 0 4px; }
.group-list { display: flex; gap: 6px; flex-wrap: wrap; }
.group-item {
  padding: 4px 12px; border-radius: 16px; font-size: 12px; cursor: pointer;
  background: #f1f5f9; color: #64748b; transition: all 0.15s; border: 1px solid transparent;
}
.group-item:hover { background: #e2e8f0; }
.group-item.active { background: #4f46e5; color: #fff; border-color: #4f46e5; }
.sidebar-conversations { flex: 1; overflow-y: auto; min-height: 0; }
.conv-list { display: flex; flex-direction: column; gap: 2px; }
.conv-item {
  display: flex; align-items: center; gap: 10px; padding: 10px 10px;
  border-radius: 10px; cursor: pointer; transition: all 0.15s; position: relative;
}
.conv-item:hover { background: #f1f5f9; }
.conv-item.active { background: #eef2ff; }
.conv-icon {
  width: 34px; height: 34px; border-radius: 10px; background: #f1f5f9;
  display: flex; align-items: center; justify-content: center; color: #64748b;
  font-size: 14px; flex-shrink: 0;
}
.conv-item.active .conv-icon { background: #4f46e5; color: #fff; }
.conv-info { flex: 1; min-width: 0; }
.conv-title { font-size: 13px; font-weight: 500; color: #1e293b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.conv-date { font-size: 11px; color: #94a3b8; margin-top: 2px; }
.conv-actions { opacity: 0; transition: opacity 0.15s; }
.conv-item:hover .conv-actions { opacity: 1; }
.conv-more { color: #94a3b8; font-size: 16px; padding: 4px; border-radius: 6px; }
.conv-more:hover { background: #e2e8f0; }
.empty-list { text-align: center; color: #94a3b8; padding: 24px; font-size: 13px; }
</style>
