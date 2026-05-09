<script setup lang="ts">
import { computed } from 'vue'
import { useCritters } from '~/composables/useCritters'
import { useCaughtStore } from '~/stores/caught'
import { useFilters } from '~/composables/useFilters'
import { useCurrentTime } from '~/composables/useNow'
import type { Critter } from '~/types/critter'

const { availableThisMonth, nextSlotToday, disappearsThisMonth, newThisMonth } = useCritters()
const store = useCaughtStore()
const { passes } = useFilters()
const { currentMonth, currentHour } = useCurrentTime()

function fmtHour(h: number): string {
  return `${String(h).padStart(2, '0')}h00`
}

interface Slot {
  hour: number
  label: string
  critters: Critter[]
}

const slots = computed<Slot[]>(() => {
  const month = currentMonth.value
  const hour = currentHour.value

  // Critters disponibles ce mois mais PAS actuellement (ni passés cette heure)
  const candidates = availableThisMonth(month).filter(c => {
    const next = nextSlotToday(c, month, hour)
    if (next === null) return false
    return passes(c, store.isCaught(c.k, c.i))
  })

  // Grouper par heure d'ouverture
  const map = new Map<number, Critter[]>()
  for (const c of candidates) {
    const h = nextSlotToday(c, month, hour)!
    const bucket = map.get(h) ?? []
    bucket.push(c)
    map.set(h, bucket)
  }

  // Trier les créneaux chronologiquement
  return [...map.entries()]
    .sort(([a], [b]) => a - b)
    .map(([h, critters]) => ({
      hour: h,
      label: fmtHour(h),
      critters: critters.sort((a, b) => {
        const ac = store.isCaught(a.k, a.i) ? 1 : 0
        const bc = store.isCaught(b.k, b.i) ? 1 : 0
        return ac - bc
      }),
    }))
})
</script>

<template>
  <section v-if="slots.length" class="later">
    <div class="block-header">
      <h2 class="block-title">
        Plus tard <span class="accent">aujourd'hui</span>
      </h2>
      <span class="block-sub">{{ slots.length }} créneau{{ slots.length > 1 ? 'x' : '' }} à venir</span>
    </div>

    <div v-for="slot in slots" :key="slot.hour" class="later-section">
      <div class="later-hour">
        <span class="h-time">{{ slot.label }}</span>
        <span class="h-count">{{ slot.critters.length }} bestiole{{ slot.critters.length > 1 ? 's' : '' }}</span>
      </div>
      <div class="grid">
        <CritterCard
          v-for="c in slot.critters"
          :key="`${c.k}-${c.i}`"
          :critter="c"
          :urgent="disappearsThisMonth(c, currentMonth)"
          :is-new="newThisMonth(c, currentMonth)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.later {
  margin-bottom: 2rem;
}

.block-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.block-title {
  font-family: 'Fraunces', serif;
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--ink);
  margin: 0;
  line-height: 1.1;
}

.block-title .accent {
  color: var(--terracotta);
  font-style: italic;
}

.block-sub {
  font-family: 'DM Mono', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-faded);
}

.later-section {
  margin-bottom: 1.5rem;
}

.later-hour {
  font-family: 'Fraunces', serif;
  font-size: 1.05rem;
  font-style: italic;
  color: var(--ink-soft);
  margin-bottom: 0.6rem;
  padding-bottom: 0.4rem;
  border-bottom: 1px dashed var(--paper-edge);
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.h-time {
  color: var(--terracotta);
  font-weight: 600;
}

.h-count {
  font-family: 'DM Mono', monospace;
  font-size: 0.7rem;
  color: var(--ink-faded);
  font-style: normal;
  letter-spacing: 0.1em;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 0.85rem;
}

@media (max-width: 480px) {
  .grid { grid-template-columns: repeat(2, 1fr); gap: 0.55rem; }
}
</style>
