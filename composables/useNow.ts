import { useNow } from '@vueuse/core'
import { computed } from 'vue'

export function useCurrentTime() {
  const now = useNow({ interval: 30_000 })

  const currentDate = computed(() => now.value)
  const currentMonth = computed(() => now.value.getMonth() + 1) // 1-12
  const currentHour = computed(() => now.value.getHours())       // 0-23

  return { currentDate, currentMonth, currentHour }
}
