<script setup lang="ts">
const props = defineProps<{
  month: number   // 1-12
  caught: number
  total: number
}>()

const emit = defineEmits<{
  prev: []
  next: []
}>()

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]
</script>

<template>
  <div class="month-nav">
    <button aria-label="Mois précédent" @click="emit('prev')">‹</button>
    <h2>{{ MONTH_NAMES[month - 1] }}</h2>
    <span class="month-count">{{ caught }} / {{ total }}</span>
    <button aria-label="Mois suivant" @click="emit('next')">›</button>
  </div>
</template>

<style scoped>
.month-nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.month-nav button {
  background: var(--paper-soft);
  border: var(--border);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-size: 1rem;
  cursor: pointer;
  color: var(--ink-soft);
  transition: all 0.15s;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.month-nav button:hover {
  background: var(--ink);
  color: var(--paper-soft);
  border-color: var(--ink);
}

h2 {
  font-family: 'Fraunces', serif;
  font-size: 2rem;
  font-weight: 600;
  font-style: italic;
  margin: 0;
  color: var(--ink);
  flex: 1;
}

.month-count {
  font-family: 'DM Mono', monospace;
  font-size: 0.75rem;
  color: var(--ink-faded);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
}
</style>
