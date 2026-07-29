<template>
  <a-layout class="main-layout" :class="{ dark: appStore.isDark }">
    <Sidebar />
    <a-layout>
      <Navbar />
      <a-layout-content class="main-content">
        <router-view v-slot="{ Component }">
          <keep-alive include="ChatView">
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import Navbar from '@/components/Navbar.vue'
import Sidebar from '@/components/Sidebar.vue'

const appStore = useAppStore()

onMounted(() => {
  document.documentElement.setAttribute('data-theme', appStore.theme)
})
</script>

<style scoped>
.main-layout {
  height: 100vh;
  overflow: hidden;
}
.main-content {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.main-layout.dark {
  background: #141414;
  color: #fff;
}
</style>
