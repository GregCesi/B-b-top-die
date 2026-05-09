<script setup lang="ts">
import { computed } from 'vue'
import { useCaughtStore } from '~/stores/caught'
import { useCritters } from '~/composables/useCritters'
import { useCurrentTime } from '~/composables/useNow'

const store = useCaughtStore()
const { availableThisMonth } = useCritters()
const { currentMonth } = useCurrentTime()

const totalCaught = computed(() => store.count())
const monthCritters = computed(() => availableThisMonth(currentMonth.value))
const monthTotal = computed(() => monthCritters.value.length)
const monthCaught = computed(
  () => monthCritters.value.filter(c => store.isCaught(c.k, c.i)).length,
)
</script>

<template>
  <header class="brand">
    <div class="brand-title">
      <span class="brand-eyebrow">Animal Crossing · New Horizons</span>
      <h1 class="brand-name">Bébétopédie</h1>
      <span class="brand-sub">Carnet de capture, hémisphère nord</span>
    </div>
    <div class="brand-stats">
      <div class="stat-card">
        <span class="num">{{ totalCaught }} <span class="total">/ 200</span></span>
        <span class="lbl">Total bébétopédie</span>
      </div>
      <div class="stat-card accent">
        <span class="num">{{ monthCaught }} <span class="total">/ {{ monthTotal }}</span></span>
        <span class="lbl">Capturable ce mois</span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.brand {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid var(--ink);
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.brand-title {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.brand-eyebrow {
  font-family: 'DM Mono', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-faded);
}

.brand-name {
  font-family: 'Fraunces', serif;
  font-weight: 800;
  font-style: italic;
  font-size: clamp(2.2rem, 5vw, 3.4rem);
  line-height: 1;
  margin: 0;
  color: var(--moss-deep);
  letter-spacing: -0.02em;
}

.brand-name::after {
  content: '';
  display: inline-block;
  width: 0.5em;
  height: 0.5em;
  margin-left: 0.2em;
  border-radius: 50%;
  background: var(--terracotta);
  vertical-align: 0.1em;
}

.brand-sub {
  font-family: 'Fraunces', serif;
  font-size: 0.95rem;
  color: var(--ink-soft);
  font-style: italic;
  margin-top: 0.25rem;
}

.brand-stats {
  display: flex;
  gap: 0.75rem;
}

.stat-card {
  background: var(--paper-soft);
  border: var(--border);
  border-radius: var(--r-md);
  padding: 0.65rem 0.9rem;
  min-width: 100px;
  box-shadow: var(--shadow-1);
}

.stat-card .num {
  font-family: 'Fraunces', serif;
  font-size: 1.6rem;
  font-weight: 600;
  line-height: 1;
  color: var(--ink);
  display: block;
}

.stat-card .num .total {
  font-size: 0.85rem;
  color: var(--ink-faded);
  font-weight: 400;
}

.stat-card .lbl {
  font-family: 'DM Mono', monospace;
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-faded);
  margin-top: 0.3rem;
  display: block;
}

.stat-card.accent {
  background: var(--moss);
  border-color: var(--moss-deep);
}

.stat-card.accent .num,
.stat-card.accent .lbl {
  color: var(--paper-soft);
}

.stat-card.accent .num .total {
  color: rgba(251, 244, 225, 0.65);
}
</style>
