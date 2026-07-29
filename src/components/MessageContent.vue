<template>
  <div class="message-content" v-html="rendered" />
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ content: string }>()

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function renderMarkdown(text: string): string {
  let html = escapeHtml(text)

  const codeBlocks: { lang: string; code: string }[] = []
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length
    codeBlocks.push({ lang: lang || '', code: code.trim() })
    return `%%CB${idx}%%`
  })

  html = html.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')

  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>')
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>')
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>')

  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>')
  html = html.replace(/~~(.+?)~~/g, '<del>$1</del>')

  html = html.replace(/^- (.+)$/gm, '<li>$1</li>')
  html = html.replace(/^\d+\. (.+)$/gm, '<li class="ordered">$1</li>')

  html = html.replace(/\n\n/g, '</p><p>')
  html = html.replace(/\n/g, '<br>')
  html = '<p>' + html + '</p>'

  html = html.replace(/%%CB(\d+)%%/g, (_, idx) => {
    const block = codeBlocks[parseInt(idx)]
    const langLabel = block.lang ? `<span class="code-lang">${block.lang}</span>` : ''
    return `<div class="code-block">
      <div class="code-header">${langLabel}<button class="copy-btn" onclick="navigator.clipboard.writeText(this.parentElement.nextElementSibling.textContent);this.textContent='已复制';setTimeout(()=>this.textContent='复制',2000)">复制</button></div>
      <pre><code>${block.code}</code></pre>
    </div>`
  })

  return html
}

const rendered = computed(() => renderMarkdown(props.content))
</script>

<style scoped>
.message-content { line-height: 1.7; }
.message-content :deep(p) { margin: 0 0 8px; }
.message-content :deep(p:last-child) { margin-bottom: 0; }
.message-content :deep(h1) { font-size: 20px; font-weight: 700; margin: 16px 0 8px; }
.message-content :deep(h2) { font-size: 17px; font-weight: 600; margin: 14px 0 6px; }
.message-content :deep(h3) { font-size: 15px; font-weight: 600; margin: 12px 0 6px; }
.message-content :deep(strong) { font-weight: 600; }
.message-content :deep(li) { margin-left: 20px; margin-bottom: 4px; }
.message-content :deep(code.inline-code) {
  background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 0.85em;
  color: #e11d48; font-family: 'JetBrains Mono', 'Consolas', monospace;
}
.code-block {
  margin: 12px 0; border-radius: 12px; overflow: hidden;
  border: 1px solid #e2e8f0; background: #0f172a;
}
.code-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 6px 14px; background: #1e293b; font-size: 12px;
}
.code-lang { color: #94a3b8; font-size: 12px; text-transform: lowercase; }
.copy-btn {
  padding: 2px 10px; border: 1px solid #334155; border-radius: 6px;
  background: transparent; color: #94a3b8; cursor: pointer; font-size: 12px;
  font-family: inherit; transition: all 0.15s;
}
.copy-btn:hover { background: #334155; color: #e2e8f0; }
.code-block :deep(pre) {
  padding: 14px 16px; margin: 0; overflow-x: auto; background: transparent;
}
.code-block :deep(code) {
  font-family: 'JetBrains Mono', 'Consolas', monospace;
  font-size: 13px; line-height: 1.6; color: #e2e8f0;
}
</style>
