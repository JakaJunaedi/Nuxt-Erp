<script setup lang="ts">
import { NavigationMenuLink } from '@/components/ui/navigation-menu'
import { cn } from '@/lib/utils'

interface Props {
  title: string
  to: string
}

defineProps<Props>()
</script>

<template>
  <li>
    <NavigationMenuLink as-child>
      <a
        :href="to"
        :class="cn(
          'block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground'
        )"
      >
        <div class="text-sm font-medium leading-none">
          {{ title }}
        </div>
        <p class="line-clamp-2 text-sm leading-snug text-muted-foreground">
          <slot />
        </p>
      </a>
    </NavigationMenuLink>
  </li>
</template>