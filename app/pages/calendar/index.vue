<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const isClient = ref(false)

// SSR-safe date
const getTodayDate = () => new Date(2026, 0, 20)

const initWeekStart = () => {
  const d = getTodayDate()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d
}

const currentWeekStart = ref(initWeekStart())
const activeFilter = ref('all')

const draggedEvent = ref<any>(null)
const dragOffset = ref({ x: 0, y: 0 })

const showAddEvent = ref(false)
const newEventData = ref({ dayIndex: 0, startHour: 9 })
const eventTitle = ref('')

const timeSlots = Array.from({ length: 14 }, (_, i) => {
  const h = i + 8
  return h > 12 ? `${h - 12} PM` : `${h} AM`
})

const filters = [
  { id: 'all', label: 'All', icon: 'lucide:layout-grid' },
  { id: 'meetings', label: 'Meetings', icon: 'lucide:video' },
  { id: 'events', label: 'Events', icon: 'lucide:calendar' },
  { id: 'holidays', label: 'Holidays', icon: 'lucide:palmtree' },
  { id: 'timeoff', label: 'Time off', icon: 'lucide:clock' },
]

const events = ref([
  { id: '1', title: 'Team Standup', startHour: 9, endHour: 10, dayIndex: 1, type: 'meetings', color: 'primary', participants: ['JD', 'AS', 'MK'] },
  { id: '2', title: 'Design Review', startHour: 11, endHour: 12.5, dayIndex: 1, type: 'meetings', color: 'violet', participants: ['JD', 'AS'] },
  { id: '3', title: 'Client Presentation', startHour: 14, endHour: 16, dayIndex: 2, type: 'events', color: 'orange', participants: ['JD', 'MK', 'TL'] },
])

const weekDays = computed(() => {
  const days = []
  const names = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
  const today = getTodayDate()

  for (let i = 0; i < 7; i++) {
    const d = new Date(currentWeekStart.value)
    d.setDate(d.getDate() + i)
    days.push({
      name: names[d.getDay()],
      date: d.getDate(),
      isToday: d.toDateString() === today.toDateString(),
    })
  }
  return days
})

const filteredEvents = computed(() =>
  events.value.filter(e => activeFilter.value === 'all' || e.type === activeFilter.value)
)

const colorClasses: Record<string, any> = {
  primary: {
    bg: 'bg-primary/10',
    border: 'border-l-primary',
    hover: 'hover:bg-primary/20',
  },
  violet: {
    bg: 'bg-violet-500/10',
    border: 'border-l-violet-500',
    hover: 'hover:bg-violet-500/20',
  },
  orange: {
    bg: 'bg-orange-500/10',
    border: 'border-l-orange-500',
    hover: 'hover:bg-orange-500/20',
  },
}

const getEventStyle = (e: any) => ({
  top: `${(e.startHour - 8) * 60}px`,
  height: `${(e.endHour - e.startHour) * 60 - 4}px`,
})

const formatTime = (h: number) => {
  const hh = Math.floor(h)
  const mm = ((h % 1) * 60).toString().padStart(2, '0')
  return `${hh}:${mm}`
}

const getEventsForDay = (i: number) =>
  filteredEvents.value.filter(e => e.dayIndex === i)

const createEvent = () => {
  if (!eventTitle.value) return
  events.value.push({
    id: Date.now().toString(),
    title: eventTitle.value,
    startHour: newEventData.value.startHour,
    endHour: newEventData.value.startHour + 1,
    dayIndex: newEventData.value.dayIndex,
    type: 'meetings',
    color: 'primary',
    participants: ['JD'],
  })
  eventTitle.value = ''
  showAddEvent.value = false
}

const currentTimePosition = computed(() => {
  if (!isClient.value) return null
  const n = new Date()
  if (n.getHours() < 8 || n.getHours() > 21) return null
  return (n.getHours() - 8) * 60 + n.getMinutes()
})

onMounted(() => (isClient.value = true))
</script>

<template>
  <div class="flex h-screen bg-background text-foreground">
    <div class="flex-1 flex flex-col overflow-hidden">

      <!-- Top -->
      <div class="border-b border-border p-4 flex items-center justify-between">
        <div class="flex gap-2">
          <button class="border border-border px-3 py-1.5 rounded-md hover:bg-accent">
            Today
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="border-b border-border px-4 py-2 flex gap-1">
        <button
          v-for="f in filters"
          :key="f.id"
          @click="activeFilter = f.id"
          class="px-3 py-1.5 rounded-md flex items-center gap-2 text-sm"
          :class="activeFilter === f.id
            ? 'bg-accent text-accent-foreground'
            : 'text-muted-foreground hover:text-foreground'"
        >
          <Icon :name="f.icon" class="h-4 w-4" />
          {{ f.label }}
        </button>
      </div>

      <!-- Grid -->
      <div class="flex-1 overflow-auto">
        <div class="flex min-w-max">

          <!-- Time -->
          <div class="w-16 border-r border-border bg-background sticky left-0 z-10">
            <div class="h-12" />
            <div v-for="t in timeSlots" :key="t" class="h-[60px] text-xs text-muted-foreground text-right pr-2">
              {{ t }}
            </div>
          </div>

          <!-- Days -->
          <div class="flex-1 flex">
            <div
              v-for="(day, i) in weekDays"
              :key="i"
              class="flex-1 min-w-[150px] border-r border-border last:border-r-0"
            >
              <div
                class="h-12 border-b border-border text-center py-2"
                :class="day.isToday ? 'bg-primary/10 text-primary' : ''"
              >
                <div class="text-xs text-muted-foreground">{{ day.name }}</div>
                <div class="font-semibold">{{ day.date }}</div>
              </div>

              <div class="relative">
                <div
                  v-for="(_, h) in timeSlots"
                  :key="h"
                  class="h-[60px] border-b border-border/50 hover:bg-muted/40 cursor-pointer"
                  @click="() => { showAddEvent = true; newEventData = { dayIndex: i, startHour: h + 8 } }"
                />

                <div
                  v-if="day.isToday && currentTimePosition"
                  class="absolute left-0 right-0 h-0.5 bg-destructive"
                  :style="{ top: `${currentTimePosition}px` }"
                />

                <div
                  v-for="e in getEventsForDay(i)"
                  :key="e.id"
                  :style="getEventStyle(e)"
                  :class="[colorClasses[e.color].bg, colorClasses[e.color].border, colorClasses[e.color].hover]"
                  class="absolute left-1 right-1 border-l-4 rounded-md p-2 text-sm transition"
                >
                  <div class="font-medium truncate">{{ e.title }}</div>
                  <div class="text-xs text-muted-foreground">
                    {{ formatTime(e.startHour) }} - {{ formatTime(e.endHour) }}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <div
        v-if="showAddEvent"
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        @click.self="showAddEvent = false"
      >
        <div class="bg-background border border-border rounded-lg p-6 w-full max-w-md">
          <h3 class="font-semibold mb-4">Add Event</h3>
          <input
            v-model="eventTitle"
            class="w-full border border-input bg-background px-3 py-2 rounded-md mb-4"
            placeholder="Event title"
          />
          <div class="flex gap-2">
            <button class="flex-1 border border-border rounded-md py-2" @click="showAddEvent=false">
              Cancel
            </button>
            <button class="flex-1 bg-primary text-primary-foreground rounded-md py-2" @click="createEvent">
              Add
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
