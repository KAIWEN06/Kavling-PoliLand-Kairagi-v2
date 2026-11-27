import { onBeforeUnmount, watch } from 'vue'

/** Versi web: tidak ada tombol Back Android, jadi Escape yang menutup lapisan teratas. */
type BackHandler = () => boolean

const handlers: BackHandler[] = []

export function registerBackHandler(handler: BackHandler): () => void {
  handlers.push(handler)
  return () => {
    const index = handlers.indexOf(handler)
    if (index >= 0) handlers.splice(index, 1)
  }
}

export function runBackHandlers(): boolean {
  return [...handlers].reverse().some((handler) => handler())
}

export function useBackToClose(isOpen: () => boolean, close: () => void): void {
  let release: (() => void) | undefined

  function stop(): void {
    release?.()
    release = undefined
  }

  watch(
    isOpen,
    (open) => {
      stop()
      if (open) release = registerBackHandler(() => (close(), true))
    },
    { immediate: true },
  )

  onBeforeUnmount(stop)
}
