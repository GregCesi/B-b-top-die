<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  open: boolean
  mode: 'export' | 'import'
  value?: string
}>()

const emit = defineEmits<{
  close: []
  apply: [json: string]
}>()

const textarea = ref<HTMLTextAreaElement | null>(null)
const localValue = ref(props.value ?? '')
const copyLabel = ref('Copier')
const error = ref('')

watch(() => props.value, v => { localValue.value = v ?? '' })
watch(() => props.open, open => {
  if (open) { error.value = ''; copyLabel.value = 'Copier' }
})

async function copy() {
  try {
    await navigator.clipboard.writeText(localValue.value)
    copyLabel.value = 'Copié ✓'
    setTimeout(() => { copyLabel.value = 'Copier' }, 2000)
  } catch {
    // fallback execCommand
    textarea.value?.select()
    document.execCommand('copy')
    copyLabel.value = 'Copié ✓'
    setTimeout(() => { copyLabel.value = 'Copier' }, 2000)
  }
}

function download() {
  const blob = new Blob([localValue.value], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'bebetopedia-export.json'
  a.click()
  URL.revokeObjectURL(url)
}

function apply() {
  error.value = ''
  try {
    JSON.parse(localValue.value) // validation basique
    emit('apply', localValue.value)
  } catch {
    error.value = 'JSON invalide — vérifiez le contenu collé.'
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal" role="dialog" :aria-label="mode === 'export' ? 'Exporter' : 'Importer'">
        <div class="modal-header">
          <h2 class="modal-title">
            {{ mode === 'export' ? 'Exporter mes données' : 'Importer des données' }}
          </h2>
          <button class="close-btn" aria-label="Fermer" @click="emit('close')">✕</button>
        </div>

        <p class="modal-hint">
          <template v-if="mode === 'export'">
            Copiez ce JSON ou téléchargez-le pour le sauvegarder.
          </template>
          <template v-else>
            Collez un JSON exporté depuis l'app ou le prototype HTML.
          </template>
        </p>

        <textarea
          ref="textarea"
          v-model="localValue"
          class="modal-textarea"
          :readonly="mode === 'export'"
          spellcheck="false"
          rows="12"
        />

        <p v-if="error" class="modal-error">{{ error }}</p>

        <div class="modal-actions">
          <template v-if="mode === 'export'">
            <button class="btn primary" @click="copy">{{ copyLabel }}</button>
            <button class="btn" @click="download">Télécharger</button>
          </template>
          <template v-else>
            <button class="btn primary" @click="apply">Appliquer</button>
          </template>
          <button class="btn ghost" @click="emit('close')">Annuler</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(42, 48, 36, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 1rem;
}

.modal {
  background: var(--paper-soft);
  border: var(--border-strong);
  border-radius: var(--r-lg);
  padding: 1.5rem;
  width: 100%;
  max-width: 560px;
  box-shadow: var(--shadow-3);
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title {
  font-family: 'Fraunces', serif;
  font-style: italic;
  font-weight: 700;
  font-size: 1.3rem;
  margin: 0;
  color: var(--moss-deep);
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  color: var(--ink-faded);
  padding: 0.25rem;
  line-height: 1;
}

.close-btn:hover { color: var(--ink); }

.modal-hint {
  margin: 0;
  font-size: 0.85rem;
  color: var(--ink-soft);
}

.modal-textarea {
  width: 100%;
  font-family: 'DM Mono', monospace;
  font-size: 0.75rem;
  line-height: 1.5;
  background: var(--paper);
  border: var(--border);
  border-radius: var(--r-sm);
  padding: 0.75rem;
  color: var(--ink);
  resize: vertical;
  outline: none;
}

.modal-textarea:focus { border-color: var(--moss); }

.modal-error {
  margin: 0;
  font-size: 0.8rem;
  color: var(--terracotta);
  font-family: 'DM Mono', monospace;
}

.modal-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.5rem 1rem;
  border-radius: 99px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  border: var(--border);
  background: var(--paper);
  color: var(--ink);
  transition: all 0.15s;
}

.btn:hover { background: var(--paper-warm); }

.btn.primary {
  background: var(--moss);
  border-color: var(--moss-deep);
  color: var(--paper-soft);
}

.btn.primary:hover { background: var(--moss-deep); }

.btn.ghost {
  background: transparent;
  border-color: transparent;
  color: var(--ink-faded);
}

.btn.ghost:hover { color: var(--ink); }
</style>
