import { ref } from 'vue'

export const toastMessage = ref('')
let timer = 0

function show(message: string) {
  toastMessage.value = message
  window.clearTimeout(timer)
  timer = window.setTimeout(() => (toastMessage.value = ''), 2600)
}

export const useToast = () => ({ success: show, error: show, info: show })
