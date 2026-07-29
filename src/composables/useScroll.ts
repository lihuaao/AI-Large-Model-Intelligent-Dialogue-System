import { ref, type Ref } from 'vue'

export function useScroll(containerRef: Ref<HTMLElement | null>) {
  const isAtBottom = ref(true)
  const autoScrollEnabled = ref(true)

  function checkIfAtBottom() {
    const el = containerRef.value
    if (!el) return
    const threshold = 60
    isAtBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight < threshold
  }

  function scrollToBottom(smooth = true) {
    const el = containerRef.value
    if (!el) return
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'instant',
    })
  }

  function handleScroll() {
    checkIfAtBottom()
    if (!isAtBottom.value) {
      autoScrollEnabled.value = false
    } else {
      autoScrollEnabled.value = true
    }
  }

  function scrollOnNewContent() {
    if (autoScrollEnabled.value) {
      scrollToBottom()
    }
  }

  return {
    isAtBottom,
    autoScrollEnabled,
    scrollToBottom,
    handleScroll,
    scrollOnNewContent,
    checkIfAtBottom,
  }
}
