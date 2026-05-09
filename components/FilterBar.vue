<script setup lang="ts">
import { useFilters } from '~/composables/useFilters'
import type { Kind } from '~/types/critter'

const { filters } = useFilters()

const kinds: Array<{ value: 'all' | Kind; label: string }> = [
  { value: 'all', label: 'Tout' },
  { value: 'fish', label: 'Poissons' },
  { value: 'bugs', label: 'Insectes' },
  { value: 'sea', label: 'Marines' },
]
</script>

<template>
  <div class="filters">
    <button
      v-for="k in kinds"
      :key="k.value"
      class="chip"
      :class="{ active: filters.kind === k.value }"
      @click="filters.kind = k.value"
    >
      {{ k.label }}
    </button>

    <span class="divider" />

    <button
      class="chip"
      :class="{ active: filters.missingOnly }"
      @click="filters.missingOnly = !filters.missingOnly"
    >
      Manquants seulement
    </button>

    <button
      class="chip rain"
      :class="{ active: filters.rainOnly }"
      @click="filters.rainOnly = !filters.rainOnly"
    >
      🌧 Pluie
    </button>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  gap: 0.4rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  align-items: center;
}

.chip {
  background: transparent;
  border: var(--border);
  color: var(--ink-soft);
  border-radius: 99px;
  padding: 0.4rem 0.85rem;
  font-family: 'DM Sans', sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.chip:hover {
  background: var(--paper-soft);
  border-color: var(--ink-soft);
}

.chip.active {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--paper-soft);
}

.chip.rain.active {
  background: var(--rain);
  border-color: var(--rain);
}

.divider {
  width: 1px;
  height: 1.2rem;
  background: var(--paper-edge);
  margin: 0 0.25rem;
}
</style>
