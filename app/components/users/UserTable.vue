<template>
  <div class="rounded-md border">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead class="w-[300px]">User</TableHead>
          <TableHead>Roles</TableHead>
          <TableHead>Employee Status</TableHead>
          <TableHead>Created</TableHead>
          <TableHead class="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-if="users.length === 0">
          <TableCell colspan="5" class="text-center py-8 text-muted-foreground">
            No users found
          </TableCell>
        </TableRow>
        
        <TableRow v-for="user in users" :key="user.id">
          <!-- User Info -->
          <TableCell>
            <div class="flex items-center gap-3">
              <Avatar class="h-10 w-10">
                <AvatarImage :src="getAvatarUrl(user.email)" />
                <AvatarFallback>{{ getInitials(user.name) }}</AvatarFallback>
              </Avatar>
              <div>
                <div class="font-medium">{{ user.name }}</div>
                <div class="text-sm text-muted-foreground">{{ user.email }}</div>
              </div>
            </div>
          </TableCell>
          
          <!-- Roles -->
          <TableCell>
            <div class="flex flex-wrap gap-1">
              <Badge
                v-for="userRole in user.roles"
                :key="userRole.roleId"
                :variant="getRoleBadgeVariant(userRole.role.name)"
              >
                {{ formatRoleName(userRole.role.name) }}
              </Badge>
              <Badge v-if="user.roles.length === 0" variant="outline">
                No Role
              </Badge>
            </div>
          </TableCell>
          
          <!-- Employee Status -->
          <TableCell>
            <div v-if="user.employee">
              <div class="flex items-center gap-2">
                <Badge :variant="getStatusVariant(user.employee.status)">
                  {{ user.employee.status }}
                </Badge>
                <span class="text-xs text-muted-foreground">
                  {{ user.employee.employeeCode }}
                </span>
              </div>
            </div>
            <Badge v-else variant="secondary">
              Not Linked
            </Badge>
          </TableCell>
          
          <!-- Created Date -->
          <TableCell>
            <div class="text-sm">
              {{ formatDate(user.createdAt) }}
            </div>
          </TableCell>
          
          <!-- Actions -->
          <TableCell class="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <Button variant="ghost" size="icon" class="h-8 w-8">
                  <Icon name="lucide:more-horizontal" class="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem @click="emit('view', user)">
                  <Icon name="lucide:eye" class="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem @click="emit('edit', user)">
                  <Icon name="lucide:edit" class="mr-2 h-4 w-4" />
                  Edit User
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  @click="emit('delete', user)"
                  class="text-destructive"
                >
                  <Icon name="lucide:trash-2" class="mr-2 h-4 w-4" />
                  Delete User
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>

<script setup lang="ts">
import type { UserWithRelations } from '~/types/user'

interface Props {
  users: UserWithRelations[]
}

interface Emits {
  (e: 'view', user: UserWithRelations): void
  (e: 'edit', user: UserWithRelations): void
  (e: 'delete', user: UserWithRelations): void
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

const getAvatarUrl = (email: string) => {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${email}`
}

const formatRoleName = (role: string) => {
  return role
    .split('_')
    .map(word => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ')
}

const getRoleBadgeVariant = (role: string) => {
  const variants: Record<string, any> = {
    SUPER_ADMIN: 'destructive',
    HR_MANAGER: 'default',
    HR_STAFF: 'secondary',
    EMPLOYEE: 'outline'
  }
  return variants[role] || 'outline'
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
    month: 'short',
    day: 'numeric'
  })
}
</script>