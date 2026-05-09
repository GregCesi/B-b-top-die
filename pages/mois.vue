<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCritters } from '~/composables/useCritters'
import { useCaughtStore } from '~/stores/caught'
import { useFilters } from '~/composables/useFilters'
import { useCurrentTime } from '~/composables/useNow'

definePageMeta({ layout: 'default' })

const { availableThisMonth, disappearsThisMonth, newThisMonth } = useCritters()
const store = useCaughtStore()
const { passes } = useFilters()
const { currentMonth } = useCurrentTime()

const viewMonth = ref(currentMonth.value)

function prev() {
  viewMonth.value = viewMonth.value === 1 ? 12 : viewMonth.value - 1
}
function next() {
  viewMonth.value = viewMonth.value === 12 ? 1 : viewMonth.value + 1
}

// Toutes les bestioles du mois passant les filtres
const monthCritters = computed(() =>
  availableThisMonth(viewMonth.value)
    .filter(c => passes(c, store.isCaught(c.k, c.i)))
    .sort((a, b) => {
      // non-capturés d'abord, puis par kind, puis par id
      const ac = store.isCaught(a.k, a.i) ? 1 : 0
      const bc = store.isCaught(b.k, b.i) ? 1 : 0
      if (ac !== bc) return ac - bc
      if (a.k !== b.k) return a.k.localeCompare(b.k)
      return a.i - b.i
    }),
)

// Sections urgence / nouveautés (sans filtres kind/missing/rain — toujours informatif)
const allMonth = computed(() => availableThisMonth(viewMonth.value))

const urgentCritters = computed(() =>
  allMonth.value.filter(c => disappearsThisMonth(c, viewMonth.value)),
)

const newCritters = computed(() =>
  allMonth.value.filter(c => newThisMonth(c, viewMonth.value)),
)

// Stats pour MonthNav
const navCaught = computed(() =>
  monthCritters.value.filter(c => store.isCaught(c.k, c.i)).length,
)
</script>

<template>
  <div class="mois">
    <MonthNav
      :month="viewMonth"
      :caught="navCaught"
      :total="monthCritters.length"
      @prev="prev"
      @next="next"
    />

    <UrgencyBlock :critters="urgentCritters" :month="viewMonth" />
    <NewBlock :critters="newCritters" :month="viewMonth" />

    <!-- Grille complète -->
    <section class="block">
      <div class="block-header">
        <h2 class="block-title">Tout le mois</h2>
        <span class="block-sub">
          {{ monthCritters.length }} bestiole{{ monthCritters.length > 1 ? 's' : '' }}
        </span>
      </div>

      <div v-if="monthCritters.length" class="grid">
        <CritterCard
          v-for="c in monthCritters"
          :key="`${c.k}-${c.i}`"
          :critter="c"
          :urgent="disappearsThisMonth(c, viewMonth)"
          :is-new="newThisMonth(c, viewMonth)"
        />
      </div>

      <p v-else class="empty">
        Aucune bestiole pour ce mois avec les filtres actifs.
      </p>
    </section>
  </div>
</template>

<style scoped>
.mois {
  display: flex;
  flex-direction: column;
}

.block {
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

.block-sub {
  font-family: 'DM Mono', monospace;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-faded);
}

.grid {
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
  padding: 1rem 0;
  margin: 0;
}
</style>
