<template>
  <div class="main-layout">
    <Sidebar />
    <div class="main-area">
      <Navbar />
      <main class="main-content">
        <router-view v-slot="{ Component }">
          <keep-alive include="ChatView">
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import Navbar from '@/components/Navbar.vue'
import Sidebar from '@/components/Sidebar.vue'
</script>

<style scoped>
.main-layout {
  display: flex; height: 100vh; overflow: hidden;
  background: #f0f2f5;
}
.main-area {
  flex: 1; display: flex; flex-direction: column; min-width: 0;
}
.main-content {
  flex: 1; overflow: hidden; display: flex; flex-direction: column;
}
</style>
