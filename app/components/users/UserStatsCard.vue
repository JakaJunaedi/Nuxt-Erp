<template>
  <Card>
    <CardContent class="pt-6">
      <div class="flex items-start justify-between">
        <div class="flex-1">
          <div class="flex items-center gap-2">
            <div
              :class="[
                'p-2 rounded-lg',
                colorClasses[color]
              ]"
            >
              <Icon :name="icon" class="h-4 w-4" />
            </div>
            <p class="text-sm font-medium text-muted-foreground">
              {{ title }}
            </p>
          </div>
          
          <div class="mt-4">
            <div class="flex items-baseline gap-2">
              <h3 class="text-3xl font-bold tracking-tight">
                {{ formatValue(value) }}
              </h3>
              <div
                v-if="trend"
                :class="[
                  'flex items-center gap-1 text-xs font-medium',
                  trend > 0 ? 'text-green-600' : 'text-red-600'
                ]"
              >
                <Icon
                  :name="trend > 0 ? 'lucide:trending-up' : 'lucide:trending-down'"
                  class="h-3 w-3"
                />
                <span>{{ Math.abs(trend) }}%</span>
              </div>
            </div>
            
            <p v-if="subtitle" class="text-xs text-muted-foreground mt-1">
              {{ subtitle }}
            </p>
          </div>
        </div>
        
        <Button
          v-if="showMenu"
          variant="ghost"
          size="icon"
          class="h-8 w-8"
        >
          <Icon name="lucide:more-vertical" class="h-4 w-4" />
        </Button>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
interface Props {
  title: string
  value: number | string
  icon: string
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'red'
  trend?: number
  subtitle?: string
  showMenu?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  color: 'blue',
  showMenu: false
})

const colorClasses = {
  blue: 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
  green: 'bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400',
  purple: 'bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400',
  orange: 'bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400',
  red: 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400'
}

const formatValue = (val: number | string) => {
  if (typeof val === 'number') {
    return val.toLocaleString()
  }
  return val
}
</script>