<script setup lang="ts">
import { computed } from 'vue'
import type { Critter } from '~/types/critter'

const props = defineProps<{
  critters: Critter[]
  highlightedIds?: Set<number>
  rowCount?: number
}>()

const ROWS = computed(() => props.rowCount ?? 5)

/**
 * Découpe la liste en colonnes de ROWS éléments (ordre column-major,
 * fidèle à la Critterpédie in-game).
 */
const columns = computed<Critter[][]>(() => {
  const cols: Critter[][] = []
  for (let i = 0; i < props.critters.length; i += ROWS.value) {
    cols.push(props.critters.slice(i, i + ROWS.value))
  }
  return cols
})
</script>

<template>
  <div class="setup-grid-wrap">
    <div class="setup-grid">
      <div
        v-for="(col, ci) in columns"
        :key="ci"
        class="setup-col"
      >
        <CritterCellMini
          v-for="critter in col"
          :key="critter.i"
          :critter="critter"
          :highlighted="highlightedIds?.has(critter.i)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.setup-grid-wrap {
  background: var(--paper-warm);
  border: var(--border);
  border-radius: var(--r-md);
  padding: 0.75rem;
  overflow: hidden;
  box-shadow: inset 0 1px 3px rgba(42, 48, 36, 0.06);
}

.setup-grid {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  padding: 4px 4px 8px;
  scrollbar-width: thin;
  scrollbar-color: var(--ink-faded) transparent;
}

.setup-grid::-webkit-scrollbar {
  height: 8px;
}
.setup-grid::-webkit-scrollbar-track {
  background: transparent;
}
.setup-grid::-webkit-scrollbar-thumb {
  background: var(--paper-edge);
  border-radius: 4px;
}

.setup-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
  scroll-snap-align: start;
}
</style>
