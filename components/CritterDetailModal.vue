<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { useCaughtStore } from '~/stores/caught'
import { useToast } from '~/composables/useToast'
import { useCurrentTime } from '~/composables/useNow'
import { useCritterDetail } from '~/composables/useCritterDetail'
import type { Critter, Kind } from '~/types/critter'

const { selected, close } = useCritterDetail()
const store = useCaughtStore()
const { show } = useToast()
const { currentMonth, currentHour } = useCurrentTime()
const { app } = useRuntimeConfig()

const KIND_LABELS: Record<Kind, string> = {
  fish: 'Poisson',
  bugs: 'Insecte',
  sea: 'Marin',
}

const MONTHS_SHORT = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

const caught = computed(() =>
  selected.value ? store.isCaught(selected.value.k, selected.value.i) : false,
)

const caughtDate = computed(() => {
  if (!selected.value) return null
  const iso = store.caughtAt(selected.value.k, selected.value.i)
  if (!iso) return null
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
})

const iconSrc = computed(() =>
  selected.value ? app.baseURL.replace(/\/$/, '') + selected.value.ic : '',
)

const hoursLabel = computed(() => formatHours(selected.value?.t ?? []))

const hourSet = computed(() => new Set(selected.value?.t ?? []))
const monthSet = computed(() => new Set(selected.value?.m ?? []))

function formatHours(hours: number[]): string {
  if (hours.length === 0) return '—'
  if (hours.length === 24) return 'Toute la journée'

  // Tentative de détection d'une plage continue avec wrap minuit.
  // ACNH stocke souvent l'ordre tel quel (ex. [16…23, 0…3] pour 16h→04h).
  const isContinuous = hours.every((h, idx) => {
    if (idx === 0) return true
    return (hours[idx - 1] + 1) % 24 === h
  })

  if (isContinuous) {
    const start = hours[0]
    const endExclusive = (hours[hours.length - 1] + 1) % 24
    return `${pad(start)}h – ${pad(endExclusive)}h`
  }

  // Fallback : plusieurs plages disjointes. On regroupe.
  const sorted = [...hours].sort((a, b) => a - b)
  const ranges: string[] = []
  let s = sorted[0]
  let p = sorted[0]
  for (let k = 1; k < sorted.length; k++) {
    if (sorted[k] === p + 1) {
      p = sorted[k]
    } else {
      ranges.push(`${pad(s)}h – ${pad((p + 1) % 24)}h`)
      s = sorted[k]
      p = sorted[k]
    }
  }
  ranges.push(`${pad(s)}h – ${pad((p + 1) % 24)}h`)
  return ranges.join(' · ')
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function formatPrice(n: number): string {
  return n.toLocaleString('fr-FR') + ' ¥'
}

function toggleCapture() {
  const c = selected.value
  if (!c) return
  const wasC = caught.value
  store.toggle(c.k, c.i)
  const msg = wasC ? `Retiré : ${c.fr}` : `Capturé : ${c.fr} ✓`
  show(msg, () => store.toggle(c.k, c.i))
  close()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && selected.value) close()
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))

// Bloque le scroll body quand le modal est ouvert
watch(selected, c => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = c ? 'hidden' : ''
})
</script>

<template>
  <Teleport to="body">
    <div v-if="selected" class="modal-backdrop" @click.self="close">
      <div class="modal" role="dialog" aria-modal="true" :aria-label="selected.fr">
        <!-- Header -->
        <div class="modal-header">
          <div class="header-main">
            <div class="icon-wrap">
              <img
                :src="iconSrc"
                :alt="selected.fr"
                width="64"
                height="64"
                class="icon"
              />
            </div>
            <div class="title-block">
              <span class="id-num">#{{ String(selected.i).padStart(2, '0') }}</span>
              <h2 class="modal-title">{{ selected.fr }}</h2>
              <p class="title-en">{{ selected.en }}</p>
              <div class="title-badges">
                <span class="badge" :class="`kind-${selected.k}`">
                  {{ KIND_LABELS[selected.k] }}
                </span>
                <span v-if="selected.w === 'rain'" class="badge rain">🌧 Pluie</span>
                <span v-if="caught" class="badge caught-badge">✓ Capturé</span>
              </div>
            </div>
          </div>
          <button class="close-btn" aria-label="Fermer" @click="close">✕</button>
        </div>

        <!-- Infos -->
        <div class="info-grid">
          <div class="info-row">
            <span class="info-label">📍 Lieu</span>
            <span class="info-value">{{ selected.l || '—' }}</span>
          </div>

          <div class="info-row">
            <span class="info-label">🕐 Heures</span>
            <span class="info-value">{{ hoursLabel }}</span>
          </div>

          <!-- Strip 24h -->
          <div class="hour-strip" aria-hidden="true">
            <span
              v-for="h in 24"
              :key="h"
              :class="{
                on: hourSet.has(h - 1),
                cur: (h - 1) === currentHour,
              }"
              :title="`${pad(h - 1)}h`"
            />
          </div>
          <div class="strip-legend">
            <span>00h</span>
            <span>06h</span>
            <span>12h</span>
            <span>18h</span>
            <span>24h</span>
          </div>

          <div class="info-row">
            <span class="info-label">📅 Mois</span>
            <span class="info-value">{{ selected.m.length }} mois / 12</span>
          </div>

          <!-- Strip 12 mois -->
          <div class="month-strip" aria-hidden="true">
            <span
              v-for="m in 12"
              :key="m"
              :class="{
                on: monthSet.has(m),
                cur: m === currentMonth,
              }"
            >{{ MONTHS_SHORT[m - 1] }}</span>
          </div>

          <div class="info-row">
            <span class="info-label">✨ Rareté</span>
            <span class="info-value">{{ selected.r || '—' }}</span>
          </div>

          <div v-if="selected.sh" class="info-row">
            <span class="info-label">🐟 Ombre</span>
            <span class="info-value">{{ selected.sh }}</span>
          </div>

          <div v-if="selected.sp" class="info-row">
            <span class="info-label">💨 Vitesse d'ombre</span>
            <span class="info-value">{{ selected.sp }}</span>
          </div>

          <div class="prices">
            <div class="price-cell">
              <span class="price-label">Nook</span>
              <span class="price-value">{{ formatPrice(selected.p) }}</span>
            </div>
            <div v-if="selected.cj" class="price-cell cj">
              <span class="price-label">CJ</span>
              <span class="price-value">{{ formatPrice(selected.cj) }}</span>
            </div>
            <div v-if="selected.fk" class="price-cell fk">
              <span class="price-label">Lionel</span>
              <span class="price-value">{{ formatPrice(selected.fk) }}</span>
            </div>
          </div>

          <p v-if="caughtDate" class="caught-meta">
            Capturé le {{ caughtDate }}
          </p>
        </div>

        <!-- Actions -->
        <div class="modal-actions">
          <button class="btn ghost" @click="close">Fermer</button>
          <button
            class="btn"
            :class="caught ? 'danger' : 'primary'"
            @click="toggleCapture"
          >
            {{ caught ? 'Annuler la capture' : 'Marquer comme capturé' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(42, 48, 36, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 1rem;
  overflow-y: auto;
}

.modal {
  background: var(--paper-soft);
  border: var(--border-strong);
  border-radius: var(--r-lg);
  padding: 1.25rem;
  width: 100%;
  max-width: 480px;
  box-shadow: var(--shadow-3);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
}

/* Header */
.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.header-main {
  display: flex;
  gap: 0.85rem;
  align-items: flex-start;
  flex: 1;
  min-width: 0;
}

.icon-wrap {
  width: 84px;
  height: 84px;
  background: var(--paper);
  border: var(--border);
  border-radius: var(--r-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon {
  max-width: 64px;
  max-height: 64px;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: -webkit-optimize-contrast;
}

.title-block {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
  flex: 1;
}

.id-num {
  font-family: 'DM Mono', monospace;
  font-size: 0.65rem;
  color: var(--ink-faded);
  letter-spacing: 0.06em;
}

.modal-title {
  font-family: 'Fraunces', serif;
  font-style: italic;
  font-weight: 700;
  font-size: 1.45rem;
  margin: 0;
  color: var(--moss-deep);
  line-height: 1.1;
}

.title-en {
  font-family: 'DM Mono', monospace;
  font-size: 0.7rem;
  color: var(--ink-faded);
  margin: 0;
  letter-spacing: 0.04em;
}

.title-badges {
  display: flex;
  gap: 0.3rem;
  flex-wrap: wrap;
  margin-top: 0.35rem;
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

.badge.kind-fish { background: var(--rain); color: var(--paper-soft); }
.badge.kind-bugs { background: var(--leaf); color: var(--moss-deep); }
.badge.kind-sea { background: var(--moss-deep); color: var(--paper-soft); }
.badge.rain { background: var(--rain); color: var(--paper-soft); }
.badge.caught-badge { background: var(--moss); color: var(--paper-soft); }

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  color: var(--ink-faded);
  padding: 0.25rem 0.5rem;
  line-height: 1;
  border-radius: var(--r-sm);
}

.close-btn:hover {
  color: var(--ink);
  background: var(--paper-warm);
}

/* Infos */
.info-grid {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
  font-size: 0.85rem;
  padding: 0.35rem 0;
  border-bottom: 1px dashed var(--paper-edge);
}

.info-label {
  color: var(--ink-soft);
  font-weight: 500;
  flex-shrink: 0;
}

.info-value {
  color: var(--ink);
  font-family: 'DM Mono', monospace;
  font-size: 0.8rem;
  text-align: right;
}

/* Strip 24 heures */
.hour-strip {
  display: flex;
  gap: 1px;
  margin-top: 0.1rem;
}

.hour-strip span {
  flex: 1;
  height: 8px;
  background: var(--paper-edge);
  border-radius: 1px;
}

.hour-strip span.on { background: var(--moss); }
.hour-strip span.cur { background: var(--terracotta); }

.strip-legend {
  display: flex;
  justify-content: space-between;
  font-family: 'DM Mono', monospace;
  font-size: 0.6rem;
  color: var(--ink-faded);
  margin-top: 0.2rem;
}

/* Strip 12 mois */
.month-strip {
  display: flex;
  gap: 2px;
  margin-top: 0.1rem;
}

.month-strip span {
  flex: 1;
  text-align: center;
  font-family: 'DM Mono', monospace;
  font-size: 0.65rem;
  font-weight: 600;
  padding: 0.3rem 0;
  background: var(--paper-edge);
  color: var(--ink-faded);
  border-radius: 3px;
}

.month-strip span.on {
  background: var(--moss);
  color: var(--paper-soft);
}

.month-strip span.cur {
  background: var(--terracotta);
  color: var(--paper-soft);
}

/* Prix */
.prices {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.price-cell {
  flex: 1;
  background: var(--paper);
  border: var(--border);
  border-radius: var(--r-sm);
  padding: 0.55rem 0.65rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.price-cell.cj { border-color: var(--terracotta); }
.price-cell.fk { border-color: var(--ochre); }

.price-label {
  font-family: 'DM Mono', monospace;
  font-size: 0.6rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-faded);
}

.price-value {
  font-family: 'Fraunces', serif;
  font-weight: 600;
  font-size: 1rem;
  color: var(--ink);
}

.caught-meta {
  margin: 0.3rem 0 0;
  font-family: 'DM Mono', monospace;
  font-size: 0.7rem;
  color: var(--moss-deep);
  text-align: center;
  padding: 0.4rem;
  background: var(--paper-warm);
  border-radius: var(--r-sm);
}

/* Actions */
.modal-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  flex-wrap: wrap;
  border-top: 1px solid var(--paper-edge);
  padding-top: 0.85rem;
}

.btn {
  padding: 0.6rem 1.1rem;
  border-radius: 99px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  border: var(--border);
  background: var(--paper);
  color: var(--ink);
  transition: all 0.15s;
}

.btn:hover { background: var(--paper-warm); }

.btn.primary {
  background: var(--moss);
  border-color: var(--moss-deep);
  color: var(--paper-soft);
}

.btn.primary:hover { background: var(--moss-deep); }

.btn.danger {
  background: var(--paper);
  border-color: var(--terracotta);
  color: var(--terracotta);
}

.btn.danger:hover {
  background: var(--terracotta);
  color: var(--paper-soft);
}

.btn.ghost {
  background: transparent;
  border-color: transparent;
  color: var(--ink-faded);
}

.btn.ghost:hover { color: var(--ink); }
</style>
