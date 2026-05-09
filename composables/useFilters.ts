import { reactive, computed } from 'vue'
import type { Critter, Filters } from '~/types/critter'

const state = reactive<Filters>({
  kind: 'all',
  missingOnly: false,
  rainOnly: false,
})

export function useFilters() {
  function passes(c: Critter, isCaught: boolean): boolean {
    if (state.kind !== 'all' && c.k !== state.kind) return false
    if (state.missingOnly && isCaught) return false
    if (state.rainOnly && c.w !== 'rain') return false
    return true
  }

  const activeCount = computed(
    () => (state.kind !== 'all' ? 1 : 0) + (state.missingOnly ? 1 : 0) + (state.rainOnly ? 1 : 0),
  )

  return { filters: state, passes, activeCount }
}
