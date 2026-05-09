<script setup lang="ts">
import { useToast } from '~/composables/useToast'

const { toast, undo, dismiss } = useToast()
</script>

<template>
  <Teleport to="body">
    <Transition name="toast">
      <div v-if="toast.visible" class="toast" role="status" aria-live="polite">
        <span class="toast-msg">{{ toast.message }}</span>
        <div class="toast-actions">
          <button v-if="toast.undoFn" class="toast-undo" @click="undo">Annuler</button>
          <button class="toast-close" aria-label="Fermer" @click="dismiss">✕</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.toast {
  position: fixed;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  background: var(--ink);
  color: var(--paper-soft);
  padding: 0.65rem 1rem;
  border-radius: 99px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  box-shadow: var(--shadow-3);
  font-size: 0.85rem;
  z-index: 200;
  white-space: nowrap;
  max-width: calc(100vw - 2rem);
}

.toast-msg {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.toast-actions {
  display: flex;
  gap: 0.4rem;
  flex-shrink: 0;
}

.toast-undo {
  background: var(--terracotta);
  border: none;
  color: var(--paper-soft);
  padding: 0.25rem 0.65rem;
  border-radius: 99px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.toast-undo:hover { opacity: 0.9; }

.toast-close {
  background: none;
  border: none;
  color: rgba(251, 244, 225, 0.6);
  font-size: 0.85rem;
  cursor: pointer;
  padding: 0 0.2rem;
  line-height: 1;
}

.toast-close:hover { color: var(--paper-soft); }

/* Transition */
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(0.75rem);
}
</style>
