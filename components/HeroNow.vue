<script setup lang="ts">
import { computed } from 'vue'
import { useCritters } from '~/composables/useCritters'
import { useCaughtStore } from '~/stores/caught'
import { useFilters } from '~/composables/useFilters'
import { useCurrentTime } from '~/composables/useNow'

const { availableNow, disappearsThisMonth, newThisMonth } = useCritters()
const store = useCaughtStore()
const { filters, passes } = useFilters()
const { currentDate, currentMonth, currentHour } = useCurrentTime()

const clockLabel = computed(() => {
  return currentDate.value.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
})

const critters = computed(() => {
  const all = availableNow(currentMonth.value, currentHour.value)
  return all
    .filter(c => passes(c, store.isCaught(c.k, c.i)))
    .sort((a, b) => {
      // non-capturés en premier
      const ac = store.isCaught(a.k, a.i) ? 1 : 0
      const bc = store.isCaught(b.k, b.i) ? 1 : 0
      return ac - bc
    })
})
</script>

<template>
  <section class="hero">
    <div class="hero-row">
      <div class="hero-kicker">
        <div>
          <span class="hero-eyebrow">À cette heure-ci</span>
          <h2 class="hero-title">Maintenant</h2>
        </div>
      </div>
      <span class="hero-clock">
        <span class="live" aria-hidden="true" />
        {{ clockLabel }}
      </span>
    </div>

    <div v-if="critters.length" class="grid">
      <CritterCard
        v-for="c in critters"
        :key="`${c.k}-${c.i}`"
        :critter="c"
        :urgent="disappearsThisMonth(c, currentMonth)"
        :is-new="newThisMonth(c, currentMonth)"
      />
    </div>

    <p v-else class="empty">
      Aucune bestiole à capturer en ce moment{{ filters.missingOnly ? ' (manquantes)' : '' }}.
    </p>
  </section>
</template>

<style scoped>
.hero {
  background: linear-gradient(135deg, var(--paper-soft), var(--paper-warm));
  border: var(--border);
  border-radius: var(--r-lg);
  padding: 1.75rem;
  margin-bottom: 2rem;
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-2);
}

.hero::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 60%;
  height: 200%;
  background: radial-gradient(circle, var(--leaf-pale), transparent 70%);
  opacity: 0.4;
  pointer-events: none;
}

.hero-row {
  position: relative;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}

.hero-eyebrow {
  font-family: 'DM Mono', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-faded);
  display: block;
}

.hero-title {
  font-family: 'Fraunces', serif;
  font-size: clamp(1.8rem, 4vw, 2.6rem);
  font-weight: 600;
  font-style: italic;
  color: var(--ink);
  margin: 0;
  line-height: 1;
}

.hero-clock {
  font-family: 'DM Mono', monospace;
  font-size: 1.1rem;
  color: var(--ink-soft);
  background: var(--paper);
  padding: 0.35rem 0.75rem;
  border-radius: 99px;
  border: var(--border);
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.live {
  display: inline-block;
  width: 6px;
  height: 6px;
  background: var(--terracotta);
  border-radius: 50%;
  animation: pulse 2s infinite;
  flex-shrink: 0;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 0.85rem;
}

@media (max-width: 480px) {
  .grid { grid-template-columns: repeat(2, 1fr); gap: 0.55rem; }
}

.empty {
  font-family: 'Fraunces', serif;
  font-style: italic;
  color: var(--ink-faded);
  text-align: center;
  padding: 1rem 0 0.5rem;
  margin: 0;
}
</style>
