import { reactive, readonly } from 'vue'

interface ToastState {
  visible: boolean
  message: string
  undoFn: (() => void) | null
}

const state = reactive<ToastState>({
  visible: false,
  message: '',
  undoFn: null,
})

let timer: ReturnType<typeof setTimeout> | null = null

export function useToast() {
  function show(message: string, undoFn?: () => void) {
    if (timer) clearTimeout(timer)
    state.message = message
    state.undoFn = undoFn ?? null
    state.visible = true
    timer = setTimeout(dismiss, 5000)
  }

  function undo() {
    state.undoFn?.()
    dismiss()
  }

  function dismiss() {
    if (timer) { clearTimeout(timer); timer = null }
    state.visible = false
    state.undoFn = null
  }

  return { toast: readonly(state), show, undo, dismiss }
}
