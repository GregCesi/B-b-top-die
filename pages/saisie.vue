<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCritters } from '~/composables/useCritters'
import { useCaughtStore } from '~/stores/caught'
import type { Kind } from '~/types/critter'

definePageMeta({ layout: 'default' })

const { byKind } = useCritters()
const store = useCaughtStore()

// ---- Onglet actif ----
const activeKind = ref<Kind>('fish')

const TABS: Array<{ kind: Kind; label: string }> = [
  { kind: 'fish', label: 'Poissons' },
  { kind: 'bugs', label: 'Insectes' },
  { kind: 'sea', label: 'Marines' },
]

const critters = computed(() => byKind(activeKind.value))

// ---- Compteur ----
const caughtCount = computed(() => critters.value.filter(c => store.isCaught(c.k, c.i)).length)

// ---- Recherche (Livrable 15) ----
const searchQuery = ref('')
const highlightedIds = computed<Set<number>>(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return new Set()
  return new Set(
    critters.value
      .filter(c => c.fr.toLowerCase().includes(q) || c.en.toLowerCase().includes(q))
      .map(c => c.i),
  )
})

// ---- Actions tout cocher / décocher ----
function checkAll() {
  critters.value.forEach(c => store.setCaught(c.k, c.i, true))
}

function uncheckAll() {
  critters.value.forEach(c => store.setCaught(c.k, c.i, false))
}

// ---- Reset complet (Livrable 28) ----
const resetStep = ref<0 | 1 | 2>(0)
let resetTimer: ReturnType<typeof setTimeout> | null = null

function startReset() {
  resetStep.value = 1
  resetTimer = setTimeout(() => { resetStep.value = 0 }, 4000)
}

function confirmReset() {
  if (resetTimer) clearTimeout(resetTimer)
  store.reset()
  resetStep.value = 0
}

function cancelReset() {
  if (resetTimer) clearTimeout(resetTimer)
  resetStep.value = 0
}

// ---- Export / Import (Livrable 16) ----
const modalMode = ref<'export' | 'import'>('export')
const modalOpen = ref(false)
const exportJson = computed(() => store.exportState())

function openExport() {
  modalMode.value = 'export'
  modalOpen.value = true
}

function openImport() {
  modalMode.value = 'import'
  modalOpen.value = true
}

function applyImport(json: string) {
  try {
    store.importState(json)
    modalOpen.value = false
  } catch (e) {
    // DataModal affiche l'erreur
  }
}
</script>

<template>
  <div class="saisie">
    <!-- Tabs kind -->
    <div class="kind-tabs">
      <button
        v-for="t in TABS"
        :key="t.kind"
        class="kind-tab"
        :class="{ active: activeKind === t.kind }"
        @click="activeKind = t.kind"
      >
        {{ t.label }}
      </button>
    </div>

    <!-- Barre d'outils -->
    <div class="setup-bar">
      <span class="setup-counter">
        {{ caughtCount }}
        <span class="small">/ {{ critters.length }}</span>
      </span>

      <input
        v-model="searchQuery"
        class="setup-search"
        type="search"
        placeholder="Rechercher…"
        aria-label="Rechercher une bestiole"
      />

      <div class="setup-actions">
        <button class="btn" @click="checkAll">Tout cocher</button>
        <button class="btn" @click="uncheckAll">Tout décocher</button>
        <button class="btn" @click="openExport">Exporter</button>
        <button class="btn" @click="openImport">Importer</button>
        <template v-if="resetStep === 0">
          <button class="btn danger" @click="startReset">Reset…</button>
        </template>
        <template v-else>
          <button class="btn danger-confirm" @click="confirmReset">⚠ Confirmer le reset</button>
          <button class="btn ghost" @click="cancelReset">Annuler</button>
        </template>
      </div>
    </div>

    <!-- Grille -->
    <div class="grid-label">
      <span>{{ activeKind === 'sea' ? '5 × 8' : '5 × 16' }} — ordre Critterpédie</span>
      <span v-if="highlightedIds.size > 0" class="hit-count">
        {{ highlightedIds.size }} résultat{{ highlightedIds.size > 1 ? 's' : '' }}
      </span>
    </div>

    <SetupGrid
      :critters="critters"
      :highlighted-ids="highlightedIds"
    />

    <!-- Modale export/import -->
    <DataModal
      :open="modalOpen"
      :mode="modalMode"
      :value="modalMode === 'export' ? exportJson : ''"
      @close="modalOpen = false"
      @apply="applyImport"
    />
  </div>
</template>

<style scoped>
.saisie {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Onglets kind */
.kind-tabs {
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
}

.kind-tab {
  padding: 0.4rem 1rem;
  border-radius: 99px;
  border: var(--border);
  background: transparent;
  color: var(--ink-soft);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.kind-tab:hover { background: var(--paper-soft); }

.kind-tab.active {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--paper-soft);
}

/* Barre d'outils */
.setup-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  background: var(--paper-soft);
  border: var(--border);
  border-radius: var(--r-md);
  flex-wrap: wrap;
}

.setup-counter {
  font-family: 'Fraunces', serif;
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
}

.setup-counter .small {
  font-size: 0.85rem;
  color: var(--ink-faded);
  font-weight: 400;
}

.setup-search {
  flex: 1;
  min-width: 160px;
  max-width: 280px;
  padding: 0.45rem 0.75rem;
  border: var(--border);
  border-radius: 99px;
  background: var(--paper);
  font-family: 'DM Sans', sans-serif;
  font-size: 0.85rem;
  color: var(--ink);
  outline: none;
}

.setup-search:focus { border-color: var(--moss); }

.setup-actions {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.4rem 0.85rem;
  border-radius: 99px;
  border: var(--border);
  background: var(--paper);
  color: var(--ink-soft);
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.btn:hover {
  background: var(--paper-warm);
  color: var(--ink);
}

.btn.danger {
  color: var(--terracotta);
  border-color: var(--terracotta);
}

.btn.danger:hover {
  background: var(--terracotta);
  color: var(--paper-soft);
}

.btn.danger-confirm {
  background: var(--terracotta);
  border-color: var(--terracotta);
  color: var(--paper-soft);
  font-weight: 600;
}

.btn.danger-confirm:hover { opacity: 0.9; }

.btn.ghost {
  background: transparent;
  border-color: transparent;
  color: var(--ink-faded);
}

.btn.ghost:hover { color: var(--ink); }

/* Légende grille */
.grid-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'DM Mono', monospace;
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--ink-faded);
  padding: 0 0.25rem;
}

.hit-count {
  color: var(--terracotta);
}
</style>
