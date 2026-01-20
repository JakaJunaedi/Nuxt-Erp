<!-- UserViewDialog.vue -->
<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-[600px]">
      <DialogHeader>
        <DialogTitle>User Details</DialogTitle>
      </DialogHeader>
      
      <div v-if="user" class="space-y-6">
        <div class="flex items-center gap-4">
          <Avatar class="h-16 w-16">
            <AvatarImage :src="`https://api.dicebear.com/7.x/initials/svg?seed=${user.email}`" />
            <AvatarFallback>{{ getInitials(user.name) }}</AvatarFallback>
          </Avatar>
          <div>
            <h3 class="text-xl font-semibold">{{ user.name }}</h3>
            <p class="text-sm text-muted-foreground">{{ user.email }}</p>
          </div>
        </div>
        
        <Separator />
        
        <div class="grid gap-4">
          <div>
            <Label class="text-xs text-muted-foreground">Roles</Label>
            <div class="flex flex-wrap gap-2 mt-2">
              <Badge
                v-for="userRole in user.roles"
                :key="userRole.roleId"
              >
                {{ formatRoleName(userRole.role.name) }}
              </Badge>
              <Badge v-if="user.roles.length === 0" variant="outline">
                No roles assigned
              </Badge>
            </div>
          </div>
          
          <div>
            <Label class="text-xs text-muted-foreground">Employee Status</Label>
            <div class="mt-2">
              <div v-if="user.employee" class="space-y-2">
                <div class="flex items-center gap-2">
                  <Badge>{{ user.employee.status }}</Badge>
                  <span class="text-sm">{{ user.employee.employeeCode }}</span>
                </div>
              </div>
              <Badge v-else variant="secondary">
                Not linked to employee
              </Badge>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <Label class="text-xs text-muted-foreground">Created At</Label>
              <p class="text-sm mt-1">{{ formatDate(user.createdAt) }}</p>
            </div>
            <div>
              <Label class="text-xs text-muted-foreground">Updated At</Label>
              <p class="text-sm mt-1">{{ formatDate(user.updatedAt) }}</p>
            </div>
          </div>
        </div>
      </div>
      
      <DialogFooter>
        <Button
          variant="outline"
          @click="emit('update:open', false)"
        >
          Close
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import type { UserWithRelations } from '~/types/user'

interface Props {
  open: boolean
  user: UserWithRelations | null
}

interface Emits {
  (e: 'update:open', value: boolean): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const formatRoleName = (role: string) => {
  return role
    .split('_')
    .map(word => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ')
}

const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>