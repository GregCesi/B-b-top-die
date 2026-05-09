<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import { useCurrentTime } from '~/composables/useNow'

const route = useRoute()
const { currentDate } = useCurrentTime()

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]

const todayLabel = computed(() => {
  const d = currentDate.value
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
})

const monthLabel = computed(() => MONTH_NAMES[currentDate.value.getMonth()])

const tabs = [
  { to: '/', label: "Aujourd'hui", meta: todayLabel },
  { to: '/mois', label: 'Ce mois', meta: monthLabel },
  { to: '/saisie', label: 'Saisie initiale', meta: 'État de départ' },
]

function isActive(to: string): boolean {
  return route.path === to
}
</script>

<template>
  <nav class="tabs">
    <NuxtLink
      v-for="tab in tabs"
      :key="tab.to"
      :to="tab.to"
      class="tab-btn"
      :class="{ active: isActive(tab.to) }"
    >
      {{ tab.label }}
      <span class="tab-meta">
        {{ typeof tab.meta === 'string' ? tab.meta : tab.meta.value }}
      </span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: 0;
  margin-bottom: 1.5rem;
  border-bottom: var(--border-strong);
}

.tab-btn {
  background: none;
  border: none;
  padding: 0.85rem 1.25rem 1rem;
  font-family: 'Fraunces', serif;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--ink-faded);
  cursor: pointer;
  position: relative;
  transition: color 0.15s;
  font-style: italic;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.tab-btn:hover {
  color: var(--ink);
}

.tab-btn.active {
  color: var(--moss-deep);
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 1rem;
  right: 1rem;
  height: 3px;
  background: var(--terracotta);
  border-radius: 2px 2px 0 0;
}

.tab-meta {
  display: block;
  font-family: 'DM Mono', monospace;
  font-size: 0.65rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-faded);
  font-style: normal;
  margin-top: 0.15rem;
  font-weight: 500;
}
</style>
