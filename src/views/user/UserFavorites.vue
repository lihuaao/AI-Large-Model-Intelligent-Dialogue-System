<template>
  <div class="favorites-page">
    <div class="page-header">
      <h2>我的收藏</h2>
      <Button @click="handleExportAll">批量导出</Button>
    </div>

    <InputSearch v-model:value="searchText" placeholder="搜索收藏…" style="width: 300px; margin-bottom: 16px" />

    <List :dataSource="filteredFavorites">
      <template #renderItem="{ item }">
        <ListItem>
          <ListItemMeta>
            <template #title>
              <Tag :color="item.role === 'user' ? 'blue' : 'green'">{{ item.role === 'user' ? '问' : '答' }}</Tag>
              {{ item.content.slice(0, 100) }}…
            </template>
            <template #description>{{ new Date(item.timestamp).toLocaleString('zh-CN') }}</template>
          </ListItemMeta>
          <template #actions>
            <Button size="small" type="link" @click="handleRemove(item)">取消收藏</Button>
          </template>
        </ListItem>
      </template>
    </List>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import * as userApi from '@/api/user'
import { message } from 'ant-design-vue'

const favorites = ref<any[]>([])
const searchText = ref('')

const filteredFavorites = computed(() =>
  favorites.value.filter((f) => !searchText.value || f.content?.includes(searchText.value)),
)

async function handleRemove(item: any) {
  await userApi.toggleFavorite(item.id)
  favorites.value = favorites.value.filter((f) => f.id !== item.id)
  message.success('已取消收藏')
}

function handleExportAll() {
  const text = favorites.value.map((f) => `[${f.role}] ${f.content}`).join('\n\n---\n\n')
  const blob = new Blob([text], { type: 'text/plain' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'favorites.md'
  a.click()
}

onMounted(async () => {
  favorites.value = await userApi.fetchFavoriteMessages()
})
</script>

<style scoped>
.favorites-page { padding: 24px; max-width: 800px; margin: 0 auto; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
</style>
