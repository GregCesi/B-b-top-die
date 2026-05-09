<script setup lang="ts">
import { computed } from 'vue'
import { useCaughtStore } from '~/stores/caught'
import { useToast } from '~/composables/useToast'
import { useCurrentTime } from '~/composables/useNow'
import type { Critter } from '~/types/critter'

const props = defineProps<{
  critter: Critter
  urgent?: boolean
  isNew?: boolean
}>()

const store = useCaughtStore()
const { show } = useToast()
const { currentMonth } = useCurrentTime()
const { app } = useRuntimeConfig()

const caught = computed(() => store.isCaught(props.critter.k, props.critter.i))
const iconSrc = computed(() => app.baseURL.replace(/\/$/, '') + props.critter.ic)

const KIND_LABELS: Record<string, string> = { fish: 'Poisson', bugs: 'Insecte', sea: 'Marin' }

const MONTHS_SHORT = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

function toggle() {
  const wasC = caught.value
  store.toggle(props.critter.k, props.critter.i)
  const name = props.critter.fr
  const msg = wasC ? `Retiré : ${name}` : `Capturé : ${name} ✓`
  show(msg, () => store.toggle(props.critter.k, props.critter.i))
}
</script>

<template>
  <div
    class="card"
    :class="{ caught }"
    role="checkbox"
    :aria-checked="caught"
    :aria-label="`${critter.fr} — ${caught ? 'capturé' : 'non capturé'}`"
    tabindex="0"
    @click="toggle"
    @keydown.enter.space.prevent="toggle"
  >
    <!-- Icône -->
    <div class="icon-wrap">
      <img
        class="icon"
        :src="iconSrc"
        :alt="critter.fr"
        width="56"
        height="56"
        loading="lazy"
      />
    </div>

    <!-- Badges -->
    <div v-if="urgent || isNew || critter.w === 'rain'" class="badges">
      <span v-if="urgent" class="badge urgent">🔥 Fin de mois</span>
      <span v-if="isNew" class="badge new">✨ Nouveau</span>
      <span v-if="critter.w === 'rain'" class="badge rain">🌧 Pluie</span>
    </div>

    <!-- Nom -->
    <p class="name">{{ critter.fr }}</p>
    <p class="name-en">{{ critter.en }}</p>

    <!-- Méta -->
    <div class="meta">
      <span v-if="critter.l" class="meta-row">📍 {{ critter.l }}</span>
      <span v-if="critter.sh" class="meta-row">🐟 {{ critter.sh }}</span>
      <span class="meta-row">
        <span class="badge" :class="`kind-${critter.k}`">{{ KIND_LABELS[critter.k] }}</span>
        <span class="price">{{ critter.p.toLocaleString('fr-FR') }} ¥</span>
      </span>
    </div>

    <!-- Strip 12 mois -->
    <div class="month-strip" aria-hidden="true">
      <span
        v-for="m in 12"
        :key="m"
        :class="{
          on: critter.m.includes(m),
          cur: m === currentMonth,
        }"
      />
    </div>
  </div>
</template>

<style scoped>
.card {
  background: var(--paper-soft);
  border: var(--border);
  border-radius: var(--r-md);
  padding: 0.85rem;
  cursor: pointer;
  position: relative;
  transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s;
  box-shadow: var(--shadow-1);
  overflow: hidden;
  user-select: none;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-2);
  border-color: var(--ink-faded);
}

.card.caught {
  background: var(--paper-warm);
  border-color: var(--leaf);
}

.card.caught::after {
  content: '✓';
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  width: 22px;
  height: 22px;
  background: var(--moss);
  color: var(--paper-soft);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.75rem;
}

/* Icône */
.icon-wrap {
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--paper);
  border-radius: var(--r-sm);
  margin-bottom: 0.55rem;
}

.icon {
  max-width: 56px;
  max-height: 56px;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: -webkit-optimize-contrast;
  transition: opacity 0.2s, filter 0.2s;
}

.card.caught .icon {
  opacity: 0.5;
  filter: saturate(0.6);
}

/* Badges */
.badges {
  display: flex;
  gap: 0.25rem;
  flex-wrap: wrap;
  margin-bottom: 0.4rem;
}

.badge {
  display: inline-block;
  font-family: 'DM Mono', monospace;
  font-size: 0.6rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.15rem 0.45rem;
  border-radius: 3px;
  font-weight: 600;
}

.badge.urgent { background: var(--terracotta); color: var(--paper-soft); }
.badge.new { background: var(--ochre); color: var(--ink); }
.badge.rain { background: var(--rain); color: var(--paper-soft); }
.badge.kind-fish { background: var(--rain); color: var(--paper-soft); }
.badge.kind-bugs { background: var(--leaf); color: var(--moss-deep); }
.badge.kind-sea { background: var(--moss-deep); color: var(--paper-soft); }

/* Noms */
.name {
  font-family: 'Fraunces', serif;
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0 0 0.1rem;
  line-height: 1.15;
  color: var(--ink);
  padding-right: 1.5rem;
  transition: color 0.15s, text-decoration 0.15s;
}

.card.caught .name {
  text-decoration: line-through;
  text-decoration-color: var(--moss);
  text-decoration-thickness: 1.5px;
  color: var(--ink-soft);
}

.name-en {
  font-family: 'DM Mono', monospace;
  font-size: 0.65rem;
  color: var(--ink-faded);
  margin: 0 0 0.45rem;
  letter-spacing: 0.04em;
}

/* Méta */
.meta {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-size: 0.72rem;
  color: var(--ink-soft);
  margin-bottom: 0.5rem;
  flex: 1;
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.price {
  font-family: 'DM Mono', monospace;
  font-size: 0.7rem;
  color: var(--ink-faded);
}

/* Strip mois */
.month-strip {
  display: flex;
  gap: 1px;
  margin-top: auto;
}

.month-strip span {
  flex: 1;
  height: 4px;
  background: var(--paper-edge);
  border-radius: 1px;
}

.month-strip span.on { background: var(--moss); }
.month-strip span.cur { background: var(--terracotta); }
</style>
