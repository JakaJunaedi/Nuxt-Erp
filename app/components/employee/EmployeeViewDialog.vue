<!-- EmployeeViewDialog.vue -->
<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-[700px]">
      <DialogHeader>
        <DialogTitle>Employee Details</DialogTitle>
      </DialogHeader>
      
      <div v-if="employee" class="space-y-6">
        <div class="flex items-center gap-4">
          <Avatar class="h-20 w-20">
            <AvatarImage :src="`https://api.dicebear.com/7.x/initials/svg?seed=${employee.name}`" />
            <AvatarFallback>{{ getInitials(employee.name) }}</AvatarFallback>
          </Avatar>
          <div class="flex-1">
            <h3 class="text-2xl font-semibold">{{ employee.name }}</h3>
            <p class="text-sm text-muted-foreground">{{ employee.employeeCode }}</p>
            <Badge :variant="getStatusVariant(employee.status)" class="mt-2">
              {{ employee.status }}
            </Badge>
          </div>
        </div>
        
        <Separator />
        
        <div class="grid grid-cols-2 gap-6">
          <div class="space-y-4">
            <div>
              <Label class="text-xs text-muted-foreground">Position</Label>
              <p class="text-sm font-medium mt-1">{{ employee.jabatan.name }}</p>
              <p class="text-xs text-muted-foreground">Level {{ employee.jabatan.level }}</p>
            </div>
            
            <div>
              <Label class="text-xs text-muted-foreground">Email</Label>
              <p class="text-sm mt-1">{{ employee.email || 'Not provided' }}</p>
            </div>
            
            <div>
              <Label class="text-xs text-muted-foreground">Phone</Label>
              <p class="text-sm mt-1">{{ employee.phone || 'Not provided' }}</p>
            </div>
          </div>
          
          <div class="space-y-4">
            <div>
              <Label class="text-xs text-muted-foreground">Join Date</Label>
              <p class="text-sm mt-1">{{ formatDate(employee.joinDate) }}</p>
            </div>
            
            <div v-if="employee.resignDate">
              <Label class="text-xs text-muted-foreground">Resign Date</Label>
              <p class="text-sm mt-1">{{ formatDate(employee.resignDate) }}</p>
            </div>
            
            <div v-if="employee.user">
              <Label class="text-xs text-muted-foreground">User Account</Label>
              <div class="mt-1">
                <p class="text-sm font-medium">{{ employee.user.name }}</p>
                <p class="text-xs text-muted-foreground">{{ employee.user.email }}</p>
              </div>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <div class="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
          <div>
            <Label class="text-xs text-muted-foreground">Created At</Label>
            <p class="mt-1">{{ formatDateTime(employee.createdAt) }}</p>
          </div>
          <div>
            <Label class="text-xs text-muted-foreground">Last Updated</Label>
            <p class="mt-1">{{ formatDateTime(employee.updatedAt) }}</p>
          </div>
        </div>
      </div>
      
      <DialogFooter>
        <Button variant="outline" @click="emit('update:open', false)">
          Close
        </Button>
        <Button @click="handleEdit">
          <Icon name="lucide:edit" class="mr-2 h-4 w-4" />
          Edit Employee
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import type { EmployeeWithRelations } from '~/types/employee'

interface Props {
  open: boolean
  employee: EmployeeWithRelations | null
}

interface Emits {
  (e: 'update:open', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

const getStatusVariant = (status: string) => {
  const variants: Record<string, any> = {
    ACTIVE: 'default',
    PROBATION: 'secondary',
    RESIGNED: 'outline',
    TERMINATED: 'destructive'
  }
  return variants[status] || 'outline'
}

const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatDateTime = (date: string | Date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleEdit = () => {
  emit('update:open', false)
  // TODO: Open edit dialog
}
</script>