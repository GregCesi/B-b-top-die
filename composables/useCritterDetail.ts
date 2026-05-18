import { ref } from 'vue'
import type { Critter } from '~/types/critter'

const selected = ref<Critter | null>(null)

export function useCritterDetail() {
  function open(critter: Critter) {
    selected.value = critter
  }

  function close() {
    selected.value = null
  }

  return { selected, open, close }
}
