<script setup lang="ts">
import type { Critter } from '~/types/critter'

defineProps<{
  critters: Critter[]
  month: number
}>()
</script>

<template>
  <section v-if="critters.length" class="block">
    <div class="block-header">
      <h2 class="block-title">
        <span class="accent">Disparaît</span> à la fin du mois
      </h2>
      <span class="block-sub">Dernière chance</span>
    </div>
    <div class="grid">
      <CritterCard
        v-for="c in critters"
        :key="`${c.k}-${c.i}`"
        :critter="c"
        :urgent="true"
      />
    </div>
  </section>
</template>

<style scoped>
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

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 0.85rem;
}

@media (max-width: 480px) {
  .grid { grid-template-columns: repeat(2, 1fr); gap: 0.55rem; }
}
</style>
