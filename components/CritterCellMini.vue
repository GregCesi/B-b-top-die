<script setup lang="ts">
import { computed } from 'vue'
import { useCaughtStore } from '~/stores/caught'
import type { Critter } from '~/types/critter'

const props = defineProps<{
  critter: Critter
  highlighted?: boolean
}>()

const store = useCaughtStore()
const { app } = useRuntimeConfig()

const caught = computed(() => store.isCaught(props.critter.k, props.critter.i))
const iconSrc = computed(() => app.baseURL.replace(/\/$/, '') + props.critter.ic)

function toggle() {
  store.toggle(props.critter.k, props.critter.i)
}
</script>

<template>
  <div
    class="cell"
    :class="{ caught: caught, hit: highlighted }"
    :aria-label="`${critter.fr} — ${caught ? 'capturé' : 'non capturé'}`"
    role="checkbox"
    :aria-checked="caught"
    tabindex="0"
    @click="toggle"
    @keydown.enter.space.prevent="toggle"
  >
    <span class="num">#{{ String(critter.i).padStart(2, '0') }}</span>
    <span class="icon">
      <img
        :src="iconSrc"
        :alt="critter.fr"
        width="50"
        height="50"
        loading="lazy"
      />
    </span>
    <span class="nm">{{ critter.fr }}</span>
  </div>
</template>

<style scoped>
.cell {
  width: 92px;
  height: 92px;
  background: var(--paper);
  border: 1.5px solid var(--paper-edge);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 3px 4px 4px;
  cursor: pointer;
  position: relative;
  transition:
    transform 0.1s,
    box-shadow 0.1s,
    border-color 0.1s,
    background 0.1s;
  user-select: none;
  flex-shrink: 0;
}

.cell:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-2);
  border-color: var(--ink-faded);
  z-index: 2;
}

.num {
  font-family: 'DM Mono', monospace;
  font-size: 0.55rem;
  color: var(--ink-faded);
  letter-spacing: 0.04em;
  align-self: flex-start;
  line-height: 1;
}

.icon {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  overflow: hidden;
}

.icon img {
  max-width: 50px;
  max-height: 50px;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: -webkit-optimize-contrast;
  transition: filter 0.2s;
  /* Silhouette par défaut (non capturé) */
  filter: brightness(0) opacity(0.4);
}

.nm {
  font-size: 0.6rem;
  text-align: center;
  line-height: 1.05;
  color: var(--ink-faded);
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Survol d'un non-capturé */
.cell:not(.caught):hover .icon img {
  filter: brightness(0) opacity(0.55);
}

/* Capturé : icône couleur + fond vert pâle */
.cell.caught {
  background: linear-gradient(165deg, var(--leaf-pale), var(--paper-soft));
  border-color: var(--moss);
}

.cell.caught .icon img {
  filter: none;
}

.cell.caught .nm {
  color: var(--ink);
}

.cell.caught::after {
  content: '✓';
  position: absolute;
  top: 2px;
  right: 4px;
  color: var(--moss-deep);
  font-weight: 700;
  font-size: 0.7rem;
}

/* Résultat de recherche */
.cell.hit {
  outline: 2px solid var(--terracotta);
  outline-offset: 2px;
}
</style>
