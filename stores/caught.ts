import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'
import type { Kind, CaughtState } from '~/types/critter'

const DEFAULT_STATE: CaughtState = {
  caught: { fish: {}, bugs: {}, sea: {} },
}

export const useCaughtStore = defineStore('caught', () => {
  const storage = useStorage<CaughtState>('bebetopedia-v1', DEFAULT_STATE, undefined, {
    mergeDefaults: true,
  })

  // -------------------------------------------------------------------------
  // Reads
  // -------------------------------------------------------------------------

  function isCaught(kind: Kind, id: number): boolean {
    return String(id) in storage.value.caught[kind]
  }

  function caughtAt(kind: Kind, id: number): string | null {
    return storage.value.caught[kind][String(id)] ?? null
  }

  function count(kind?: Kind): number {
    if (kind) return Object.keys(storage.value.caught[kind]).length
    return (
      Object.keys(storage.value.caught.fish).length +
      Object.keys(storage.value.caught.bugs).length +
      Object.keys(storage.value.caught.sea).length
    )
  }

  // -------------------------------------------------------------------------
  // Writes
  // -------------------------------------------------------------------------

  function toggle(kind: Kind, id: number): void {
    const key = String(id)
    const bucket = storage.value.caught[kind]
    if (key in bucket) {
      delete bucket[key]
    } else {
      bucket[key] = new Date().toISOString()
    }
  }

  function setCaught(kind: Kind, id: number, caught: boolean): void {
    const key = String(id)
    const bucket = storage.value.caught[kind]
    if (caught && !(key in bucket)) {
      bucket[key] = new Date().toISOString()
    } else if (!caught && key in bucket) {
      delete bucket[key]
    }
  }

  function reset(kind?: Kind): void {
    if (kind) {
      storage.value.caught[kind] = {}
    } else {
      storage.value.caught = { fish: {}, bugs: {}, sea: {} }
    }
  }

  // -------------------------------------------------------------------------
  // Export / import
  // -------------------------------------------------------------------------

  function exportState(): string {
    return JSON.stringify(storage.value, null, 2)
  }

  function importState(json: string): void {
    const parsed = JSON.parse(json) as CaughtState
    // Basic shape validation
    if (
      !parsed.caught ||
      typeof parsed.caught.fish !== 'object' ||
      typeof parsed.caught.bugs !== 'object' ||
      typeof parsed.caught.sea !== 'object'
    ) {
      throw new Error('Format JSON invalide')
    }
    storage.value = parsed
  }

  return {
    storage,
    isCaught,
    caughtAt,
    count,
    toggle,
    setCaught,
    reset,
    exportState,
    importState,
  }
})
