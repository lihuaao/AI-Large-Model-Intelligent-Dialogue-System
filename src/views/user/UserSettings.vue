<template>
  <div class="settings-page">
    <a-card title="偏好设置">
      <Form layout="vertical">
        <FormItem label="主题">
          <RadioGroup v-model:value="settings.theme" @change="handleThemeChange">
            <Radio value="light">浅色模式</Radio>
            <Radio value="dark">深色模式</Radio>
          </RadioGroup>
        </FormItem>
        <FormItem label="字体大小">
          <Slider v-model:value="settings.fontSize" :min="12" :max="20" :step="1" />
        </FormItem>
        <FormItem label="自动滚动">
          <Switch v-model:checked="settings.autoScroll" />
        </FormItem>
        <FormItem label="流式动画">
          <Switch v-model:checked="settings.streamAnimation" />
        </FormItem>
        <FormItem label="自动朗读">
          <Switch v-model:checked="settings.autoRead" />
        </FormItem>
        <Divider />
        <Button danger @click="handleClearCache">清除本地缓存</Button>
        <Button danger style="margin-left: 8px" @click="handleResetAll">重置全部设置</Button>
      </Form>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import * as userApi from '@/api/user'
import { message, Modal } from 'ant-design-vue'

const appStore = useAppStore()

const settings = ref({
  theme: 'light',
  fontSize: 14,
  autoScroll: true,
  streamAnimation: true,
  autoRead: false,
})

function handleThemeChange() {
  appStore.toggleTheme()
}

function handleClearCache() {
  Modal.confirm({
    title: '清除本地缓存？',
    onOk() {
      localStorage.clear()
      message.success('已清除')
    },
  })
}

function handleResetAll() {
  Modal.confirm({
    title: '重置全部自定义配置？',
    onOk() {
      localStorage.clear()
      settings.value = { theme: 'light', fontSize: 14, autoScroll: true, streamAnimation: true, autoRead: false }
      message.success('已重置')
    },
  })
}

onMounted(async () => {
  try {
    const s = await userApi.fetchUserSettings()
    Object.assign(settings.value, s)
  } catch {}
})
</script>

<style scoped>
.settings-page { padding: 24px; max-width: 600px; margin: 0 auto; }
</style>
