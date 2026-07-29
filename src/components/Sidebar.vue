<template>
  <a-layout-sider
    v-model:collapsed="appStore.sidebarCollapsed"
    collapsible
    :width="300"
    :trigger="null"
    class="sidebar"
  >
    <div class="sidebar-header">
      <Button type="primary" block @click="handleNewChat">
        <PlusOutlined />
        <span v-if="!appStore.sidebarCollapsed">新建对话</span>
      </Button>
    </div>

    <div class="sidebar-search" v-if="!appStore.sidebarCollapsed">
      <InputSearch
        v-model:value="searchText"
        placeholder="搜索历史会话…"
        allow-clear
        size="small"
      />
    </div>

    <div class="sidebar-groups" v-if="!appStore.sidebarCollapsed">
      <Select v-model:value="currentGroup" style="width: 100%" size="small" placeholder="分组筛选" allow-clear>
        <SelectOption value="通用问答">通用问答</SelectOption>
        <SelectOption value="代码助手">代码助手</SelectOption>
        <SelectOption value="知识库问答">知识库问答</SelectOption>
      </Select>
    </div>

    <div class="sidebar-list" ref="listRef">
      <div
        v-for="conv in filteredConversations"
        :key="conv.id"
        class="sidebar-item"
        :class="{ active: conv.id === appStore.currentConversationId }"
        @click="handleSelect(conv.id)"
      >
        <div class="item-title">
          <PushpinOutlined v-if="conv.pinned" style="color: #faad14; margin-right: 4px" />
          <span>{{ conv.title || '新对话' }}</span>
        </div>
        <div class="item-meta" v-if="!appStore.sidebarCollapsed">
          <span>{{ dayjs(conv.updatedAt).format('MM-DD HH:mm') }}</span>
          <Dropdown>
            <MoreOutlined class="item-more" @click.stop />
            <template #overlay>
              <Menu @click="(e: { key: string }) => handleItemAction(e.key, conv)">
                <MenuItem key="rename">重命名</MenuItem>
                <MenuItem key="pin">{{ conv.pinned ? '取消置顶' : '置顶' }}</MenuItem>
                <MenuItem key="export">导出对话</MenuItem>
                <MenuDivider />
                <MenuItem key="delete" danger>删除</MenuItem>
              </Menu>
            </template>
          </Dropdown>
        </div>
      </div>
    </div>
  </a-layout-sider>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import * as chatApi from '@/api/chat'
import dayjs from 'dayjs'
import {
  PlusOutlined, PushpinOutlined, MoreOutlined,
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'

const router = useRouter()
const appStore = useAppStore()
const searchText = ref('')
const currentGroup = ref<string | undefined>()

const filteredConversations = computed(() => {
  let list = [...appStore.conversations]
  if (searchText.value) {
    list = list.filter((c) => c.title?.includes(searchText.value))
  }
  if (currentGroup.value) {
    list = list.filter((c) => c.groupId === currentGroup.value)
  }
  list.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))
  return list
})

async function handleNewChat() {
  const conv = await chatApi.createConversation({ title: '新对话', model: appStore.currentModel })
  appStore.conversations.unshift(conv)
  appStore.setCurrentConversation(conv.id)
  router.push(`/chat/${conv.id}`)
}

function handleSelect(id: string) {
  appStore.setCurrentConversation(id)
  router.push(`/chat/${id}`)
}

async function handleItemAction(key: string, conv: any) {
  if (key === 'rename') {
    Modal.confirm({
      title: '重命名',
      content: '',
      okText: '确认',
      async onOk() {
        await chatApi.updateConversation(conv.id, { title: conv.title })
        message.success('已重命名')
      },
    })
  } else if (key === 'pin') {
    await chatApi.updateConversation(conv.id, { pinned: !conv.pinned })
    conv.pinned = !conv.pinned
  } else if (key === 'delete') {
    Modal.confirm({ title: '确认删除？', async onOk() {
      await chatApi.deleteConversation(conv.id)
      appStore.conversations = appStore.conversations.filter((c) => c.id !== conv.id)
      message.success('已删除')
    }})
  } else if (key === 'export') {
    const blob = await chatApi.exportConversation(conv.id, 'markdown')
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `${conv.title}.md`; a.click()
    URL.revokeObjectURL(url)
  }
}

onMounted(async () => {
  try {
    appStore.setConversations(await chatApi.fetchConversations())
  } catch {}
})
</script>

<style scoped>
.sidebar {
  background: #fafafa;
  border-right: 1px solid #f0f0f0;
  overflow: hidden;
}
.sidebar-header {
  padding: 12px;
}
.sidebar-search {
  padding: 0 12px 8px;
}
.sidebar-groups {
  padding: 0 12px 8px;
}
.sidebar-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px;
}
.sidebar-item {
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 2px;
  transition: background 0.15s;
}
.sidebar-item:hover { background: #f0f0f0; }
.sidebar-item.active { background: #e6f4ff; }
.item-title {
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.item-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}
.item-more {
  opacity: 0;
  padding: 4px;
}
.sidebar-item:hover .item-more { opacity: 1; }
</style>
