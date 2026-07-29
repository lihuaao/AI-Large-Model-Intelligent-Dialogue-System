<template>
  <div class="model-settings">
    <Divider orientation="left">模型参数</Divider>
    <Form layout="vertical">
      <FormItem label="温度 (Temperature)">
        <Slider v-model:value="params.temperature" :min="0" :max="2" :step="0.1" />
        <div class="param-label"><span>严谨</span><span>创意</span></div>
      </FormItem>
      <FormItem label="最大输出长度 (Max Tokens)">
        <Slider v-model:value="params.maxTokens" :min="256" :max="8192" :step="256" />
      </FormItem>
      <FormItem label="Top-P">
        <Slider v-model:value="params.topP" :min="0" :max="1" :step="0.05" />
      </FormItem>
      <FormItem label="频率惩罚">
        <Slider v-model:value="params.frequencyPenalty" :min="-2" :max="2" :step="0.1" />
      </FormItem>
      <FormItem label="存在惩罚">
        <Slider v-model:value="params.presencePenalty" :min="-2" :max="2" :step="0.1" />
      </FormItem>
      <Button @click="resetDefaults">重置为默认</Button>
    </Form>

    <Divider orientation="left">系统提示词</Divider>
    <Select
      v-model:value="selectedPromptId"
      style="width: 100%; margin-bottom: 12px"
      placeholder="选择角色模板"
      @change="handlePromptChange"
    >
      <SelectOption
        v-for="p in chatStore.systemPrompts"
        :key="p.id"
        :value="p.id"
      >{{ p.name }}</SelectOption>
    </Select>
    <Textarea
      v-model:value="customPrompt"
      :rows="4"
      placeholder="自定义系统提示词…"
    />
    <div style="margin-top: 8px; display: flex; gap: 8px">
      <Button size="small" @click="saveAsPrompt">保存为模板</Button>
      <Button size="small" @click="chatStore.currentPrompt = null">清空角色设定</Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useChatStore } from '@/stores/chat'
import { message } from 'ant-design-vue'
import * as chatApi from '@/api/chat'

const chatStore = useChatStore()

const params = ref({
  temperature: 0.7,
  maxTokens: 4096,
  topP: 0.9,
  frequencyPenalty: 0,
  presencePenalty: 0,
})

const selectedPromptId = ref<string | undefined>()
const customPrompt = ref('')

function resetDefaults() {
  params.value = { temperature: 0.7, maxTokens: 4096, topP: 0.9, frequencyPenalty: 0, presencePenalty: 0 }
  message.success('已重置为默认参数')
}

function handlePromptChange(id: string) {
  const prompt = chatStore.systemPrompts.find((p) => p.id === id)
  if (prompt) {
    customPrompt.value = prompt.content
    chatStore.currentPrompt = prompt
  }
}

watch(customPrompt, (val) => {
  if (chatStore.currentPrompt) {
    chatStore.currentPrompt.content = val
  }
})

async function saveAsPrompt() {
  if (!customPrompt.value.trim()) return
  const name = prompt('请输入模板名称')
  if (!name) return
  await chatApi.saveSystemPrompt({ name, content: customPrompt.value })
  await chatStore.loadPrompts()
  message.success('已保存')
}

onMounted(() => chatStore.loadPrompts())
</script>

<style scoped>
.model-settings { padding: 8px 0; }
.param-label { display: flex; justify-content: space-between; font-size: 12px; color: #999; }
</style>
