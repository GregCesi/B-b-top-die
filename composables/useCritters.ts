import { computed } from 'vue'
import type { Critter, Kind } from '~/types/critter'
import data from '~/assets/data/critters.json'

const all: Critter[] = [...data.fish, ...data.bugs, ...data.sea] as Critter[]

export function useCritters() {
  function byKind(kind: Kind): Critter[] {
    return all.filter(c => c.k === kind)
  }

  /** Critters disponibles un mois donné (1-12) */
  function availableThisMonth(month: number): Critter[] {
    return all.filter(c => c.m.includes(month))
  }

  /** Critters disponibles à une heure donnée (0-23) et un mois donné */
  function availableNow(month: number, hour: number): Critter[] {
    return all.filter(c => c.m.includes(month) && c.t.includes(hour))
  }

  /**
   * Retourne true si la bestiole disparaît à la fin du mois donné,
   * c'est-à-dire qu'elle est dispo ce mois-ci mais pas le mois prochain.
   */
  function disappearsThisMonth(c: Critter, month: number): boolean {
    const next = month === 12 ? 1 : month + 1
    return c.m.includes(month) && !c.m.includes(next)
  }

  /**
   * Retourne true si la bestiole est nouvelle ce mois-ci,
   * c'est-à-dire dispo ce mois mais pas le mois précédent.
   */
  function newThisMonth(c: Critter, month: number): boolean {
    const prev = month === 1 ? 12 : month - 1
    return c.m.includes(month) && !c.m.includes(prev)
  }

  /** Prochaine heure d'ouverture de créneau après `hour`, ou null si plus rien aujourd'hui */
  function nextSlotToday(c: Critter, month: number, hour: number): number | null {
    if (!c.m.includes(month)) return null
    const future = c.t.filter(h => h > hour)
    // garde uniquement les débuts de créneaux (heure non précédée par h-1)
    const openings = future.filter(h => !c.t.includes(h - 1))
    return openings.length > 0 ? openings[0]! : null
  }

  return {
    all: computed(() => all),
    byKind,
    availableThisMonth,
    availableNow,
    disappearsThisMonth,
    newThisMonth,
    nextSlotToday,
  }
}
