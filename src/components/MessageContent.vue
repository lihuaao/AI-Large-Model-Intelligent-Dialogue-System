<template>
  <div class="message-content" v-html="renderedContent" />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  content: string
}>()

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function renderMarkdown(text: string): string {
  const escaped = escapeHtml(text)

  const codeBlockPattern = /```(\w*)\n([\s\S]*?)```/g
  let result = escaped
  const codeBlocks: string[] = []
  result = result.replace(codeBlockPattern, (_, lang, code) => {
    const idx = codeBlocks.length
    codeBlocks.push(`<pre><code class="lang-${lang || ''}">${code.trim()}</code></pre>`)
    return `%%CODEBLOCK_${idx}%%`
  })

  const inlineCodePattern = /`([^`]+)`/g
  result = result.replace(inlineCodePattern, '<code class="inline-code">$1</code>')

  result = result
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')

  result = result
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')

  result = result
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')

  result = result
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')

  result = '<p>' + result + '</p>'
  result = result.replace(/<\/p><p><\/p>/g, '</p><p>')

  result = result.replace(/%%CODEBLOCK_(\d+)%%/g, (_, idx) => codeBlocks[parseInt(idx)])

  return result
}

const renderedContent = computed(() => renderMarkdown(props.content))
</script>

<style scoped>
.message-content {
  line-height: 1.65;
  word-break: break-word;
}
.message-content :deep(p) {
  margin: 0 0 8px;
}
.message-content :deep(p:last-child) {
  margin-bottom: 0;
}
.message-content :deep(pre) {
  background: #1e1e1e;
  color: #d4d4d4;
  border-radius: 8px;
  padding: 14px 16px;
  overflow-x: auto;
  margin: 8px 0;
  font-size: 13px;
  line-height: 1.5;
}
.message-content :deep(code.inline-code) {
  background: #f0f0f0;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.9em;
  color: #d63384;
}
.message-content :deep(h1),
.message-content :deep(h2),
.message-content :deep(h3) {
  margin: 12px 0 8px;
}
.message-content :deep(li) {
  margin-left: 20px;
  list-style: disc;
}
.message-content :deep(br) {
  content: '';
  display: block;
  margin: 4px 0;
}
</style>
