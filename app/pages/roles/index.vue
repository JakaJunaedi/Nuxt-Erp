<script setup lang="ts">
import type { RoleWithPermissions } from '~~/types/role'

const { getRoles, createRole, updateRole, deleteRole, getPermissions } = useRoles()

// State
const rolesList = ref<RoleWithPermissions[]>([])
const permissionsList = ref<any[]>([])
const loading = ref(false)
const searchQuery = ref('')

// Dialog state
const showCreateDialog = ref(false)
const showEditDialog = ref(false)
const showViewDialog = ref(false)
const selectedRole = ref<RoleWithPermissions | null>(null)
const dialogLoading = ref(false)
const dialogError = ref('')

const createForm = ref({
  name: '',
  description: '',
  permissionIds: [] as string[]
})

const editForm = ref({
  name: '',
  description: '',
  permissionIds: [] as string[]
})

// Computed
const stats = computed(() => ({
  total: rolesList.value.length,
  totalUsers: rolesList.value.reduce((acc, r) => acc + (r._count?.users || 0), 0),
  totalPermissions: permissionsList.value.length
}))

const filteredRoles = computed(() => {
  if (!searchQuery.value) return rolesList.value
  const query = searchQuery.value.toLowerCase()
  return rolesList.value.filter(role => 
    role.name.toLowerCase().includes(query) ||
    role.description?.toLowerCase().includes(query)
  )
})

// Fetch data from API
const fetchRoles = async () => {
  loading.value = true
  try {
    const response = await getRoles()
    rolesList.value = response.data
  } catch (error) {
    console.error('Failed to fetch roles:', error)
  } finally {
    loading.value = false
  }
}

const fetchPermissions = async () => {
  try {
    const response = await getPermissions()
    permissionsList.value = response.data
  } catch (error) {
    console.error('Failed to fetch permissions:', error)
  }
}

// Methods
const resetFilters = () => {
  searchQuery.value = ''
}

const openCreateDialog = () => {
  createForm.value = { name: '', description: '', permissionIds: [] }
  dialogError.value = ''
  showCreateDialog.value = true
}

const openEditDialog = (role: RoleWithPermissions) => {
  selectedRole.value = role
  editForm.value = {
    name: role.name,
    description: role.description || '',
    permissionIds: role.permissions?.map(p => p.permission.id) || []
  }
  dialogError.value = ''
  showEditDialog.value = true
}

const openViewDialog = (role: RoleWithPermissions) => {
  selectedRole.value = role
  showViewDialog.value = true
}

const handleCreate = async () => {
  if (!createForm.value.name.trim()) {
    dialogError.value = 'Name is required'
    return
  }
  
  dialogLoading.value = true
  dialogError.value = ''
  
  try {
    await createRole({
      name: createForm.value.name.trim(),
      description: createForm.value.description.trim() || undefined,
      permissionIds: createForm.value.permissionIds.length > 0 ? createForm.value.permissionIds : undefined
    })
    showCreateDialog.value = false
    await fetchRoles()
  } catch (error: any) {
    dialogError.value = error.data?.message || 'Failed to create role'
  } finally {
    dialogLoading.value = false
  }
}

const handleUpdate = async () => {
  if (!selectedRole.value) return
  if (!editForm.value.name.trim()) {
    dialogError.value = 'Name is required'
    return
  }
  
  dialogLoading.value = true
  dialogError.value = ''
  
  try {
    await updateRole(selectedRole.value.id, {
      name: editForm.value.name.trim(),
      description: editForm.value.description.trim() || undefined,
      permissionIds: editForm.value.permissionIds
    })
    showEditDialog.value = false
    await fetchRoles()
  } catch (error: any) {
    dialogError.value = error.data?.message || 'Failed to update role'
  } finally {
    dialogLoading.value = false
  }
}

const handleDelete = async (role: RoleWithPermissions) => {
  if (role._count?.users && role._count.users > 0) {
    alert(`Cannot delete "${role.name}" because it has ${role._count.users} users assigned.`)
    return
  }
  
  if (confirm(`Are you sure you want to delete "${role.name}"?`)) {
    try {
      await deleteRole(role.id)
      await fetchRoles()
    } catch (error: any) {
      alert(error.data?.message || 'Failed to delete role')
    }
  }
}

const togglePermission = (permissionId: string, form: typeof createForm.value | typeof editForm.value) => {
  const index = form.permissionIds.indexOf(permissionId)
  if (index === -1) {
    form.permissionIds.push(permissionId)
  } else {
    form.permissionIds.splice(index, 1)
  }
}

const groupPermissionsByCategory = (permissions: any[]) => {
  const groups: Record<string, any[]> = {}
  permissions.forEach(p => {
    const category = p.name.split('_')[0] || 'OTHER'
    if (!groups[category]) groups[category] = []
    groups[category].push(p)
  })
  return groups
}

// Initial load
onMounted(() => {
  fetchRoles()
  fetchPermissions()
})
</script>

<template>
  <div class="w-full space-y-6 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">Role Management</h1>
        <p class="text-muted-foreground mt-1">Manage roles and permissions</p>
      </div>
      <Button @click="openCreateDialog">
        <Icon name="lucide:plus" class="mr-2 h-4 w-4" />
        Add Role
      </Button>
    </div>

    <!-- Stats Cards -->
    <div class="grid gap-4 md:grid-cols-3">
      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Total Roles</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.total }}</h3>
            </div>
            <div class="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Icon name="lucide:shield" class="h-6 w-6 text-blue-600 dark:text-blue-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Users with Roles</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.totalUsers }}</h3>
            </div>
            <div class="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Icon name="lucide:users" class="h-6 w-6 text-green-600 dark:text-green-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Permissions</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.totalPermissions }}</h3>
            </div>
            <div class="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Icon name="lucide:key" class="h-6 w-6 text-purple-600 dark:text-purple-300" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Filters -->
    <Card>
      <CardContent class="p-6">
        <div class="flex gap-4">
          <div class="flex-1">
            <div class="relative">
              <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="Search roles..."
                class="pl-9"
              />
            </div>
          </div>
          <Button variant="outline" @click="resetFilters">
            <Icon name="lucide:x" class="h-4 w-4 mr-2" />
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- Roles Grid -->
    <div v-if="loading" class="flex justify-center py-12">
      <Icon name="lucide:loader-2" class="h-8 w-8 animate-spin text-muted-foreground" />
    </div>

    <div v-else-if="filteredRoles.length === 0" class="text-center py-12">
      <Icon name="lucide:shield-off" class="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <p class="text-muted-foreground">No roles found</p>
      <Button variant="outline" class="mt-4" @click="openCreateDialog">
        Add First Role
      </Button>
    </div>

    <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card v-for="role in filteredRoles" :key="role.id" class="hover:shadow-lg transition-shadow">
        <CardHeader class="pb-3">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div class="p-2 bg-primary/10 rounded-lg">
                <Icon name="lucide:shield" class="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle class="text-lg">{{ role.name }}</CardTitle>
                <p class="text-sm text-muted-foreground mt-1">
                  {{ role._count?.users || 0 }} users
                </p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger as-child>
                <Button variant="ghost" size="icon" class="h-8 w-8">
                  <Icon name="lucide:more-vertical" class="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem @click="openViewDialog(role)">
                  <Icon name="lucide:eye" class="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem @click="openEditDialog(role)">
                  <Icon name="lucide:pencil" class="mr-2 h-4 w-4" />
                  Edit Role
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  @click="handleDelete(role)"
                  class="text-destructive"
                  :disabled="role._count?.users && role._count.users > 0"
                >
                  <Icon name="lucide:trash-2" class="mr-2 h-4 w-4" />
                  Delete Role
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <p v-if="role.description" class="text-sm text-muted-foreground mb-3">
            {{ role.description }}
          </p>
          <div class="flex flex-wrap gap-1">
            <span 
              v-for="perm in role.permissions?.slice(0, 3)" 
              :key="perm.permission.id"
              class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-secondary text-secondary-foreground"
            >
              {{ perm.permission.name }}
            </span>
            <span 
              v-if="role.permissions && role.permissions.length > 3"
              class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-muted text-muted-foreground"
            >
              +{{ role.permissions.length - 3 }} more
            </span>
            <span 
              v-if="!role.permissions || role.permissions.length === 0"
              class="text-xs text-muted-foreground"
            >
              No permissions assigned
            </span>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Create Dialog -->
    <Dialog v-model:open="showCreateDialog">
      <DialogContent class="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Role</DialogTitle>
          <DialogDescription>Define a new role with specific permissions</DialogDescription>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="create-name">Role Name</Label>
              <Input
                id="create-name"
                v-model="createForm.name"
                placeholder="e.g. DEPARTMENT_MANAGER"
              />
            </div>
            <div class="space-y-2">
              <Label for="create-description">Description</Label>
              <Input
                id="create-description"
                v-model="createForm.description"
                placeholder="Brief description of this role"
              />
            </div>
          </div>
          
          <Separator />
          
          <div class="space-y-3">
            <Label>Permissions</Label>
            <div v-for="(perms, category) in groupPermissionsByCategory(permissionsList)" :key="category" class="space-y-2">
              <h4 class="text-sm font-medium text-muted-foreground">{{ category }}</h4>
              <div class="grid grid-cols-2 gap-2">
                <div 
                  v-for="perm in perms" 
                  :key="perm.id"
                  class="flex items-center space-x-2"
                >
                  <Checkbox 
                    :id="`create-perm-${perm.id}`"
                    :checked="createForm.permissionIds.includes(perm.id)"
                    @update:checked="togglePermission(perm.id, createForm)"
                  />
                  <label 
                    :for="`create-perm-${perm.id}`" 
                    class="text-sm cursor-pointer"
                  >
                    {{ perm.name }}
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <div v-if="dialogError" class="rounded-md bg-destructive/10 p-3">
            <p class="text-sm text-destructive">{{ dialogError }}</p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="showCreateDialog = false" :disabled="dialogLoading">
            Cancel
          </Button>
          <Button @click="handleCreate" :disabled="dialogLoading">
            <Icon v-if="dialogLoading" name="lucide:loader-2" class="mr-2 h-4 w-4 animate-spin" />
            Create Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Edit Dialog -->
    <Dialog v-model:open="showEditDialog">
      <DialogContent class="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Role</DialogTitle>
          <DialogDescription>Update role details and permissions</DialogDescription>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label for="edit-name">Role Name</Label>
              <Input
                id="edit-name"
                v-model="editForm.name"
                placeholder="e.g. DEPARTMENT_MANAGER"
              />
            </div>
            <div class="space-y-2">
              <Label for="edit-description">Description</Label>
              <Input
                id="edit-description"
                v-model="editForm.description"
                placeholder="Brief description of this role"
              />
            </div>
          </div>
          
          <Separator />
          
          <div class="space-y-3">
            <Label>Permissions ({{ editForm.permissionIds.length }} selected)</Label>
            <div v-for="(perms, category) in groupPermissionsByCategory(permissionsList)" :key="category" class="space-y-2">
              <h4 class="text-sm font-medium text-muted-foreground">{{ category }}</h4>
              <div class="grid grid-cols-2 gap-2">
                <div 
                  v-for="perm in perms" 
                  :key="perm.id"
                  class="flex items-center space-x-2"
                >
                  <Checkbox 
                    :id="`edit-perm-${perm.id}`"
                    :checked="editForm.permissionIds.includes(perm.id)"
                    @update:checked="togglePermission(perm.id, editForm)"
                  />
                  <label 
                    :for="`edit-perm-${perm.id}`" 
                    class="text-sm cursor-pointer"
                  >
                    {{ perm.name }}
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <div v-if="dialogError" class="rounded-md bg-destructive/10 p-3">
            <p class="text-sm text-destructive">{{ dialogError }}</p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="showEditDialog = false" :disabled="dialogLoading">
            Cancel
          </Button>
          <Button @click="handleUpdate" :disabled="dialogLoading">
            <Icon v-if="dialogLoading" name="lucide:loader-2" class="mr-2 h-4 w-4 animate-spin" />
            Update Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- View Dialog -->
    <Dialog v-model:open="showViewDialog">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle class="flex items-center gap-2">
            <Icon name="lucide:shield" class="h-5 w-5" />
            {{ selectedRole?.name }}
          </DialogTitle>
          <DialogDescription>{{ selectedRole?.description || 'No description provided' }}</DialogDescription>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <div class="flex items-center gap-4 text-sm">
            <div class="flex items-center gap-2">
              <Icon name="lucide:users" class="h-4 w-4 text-muted-foreground" />
              <span>{{ selectedRole?._count?.users || 0 }} users</span>
            </div>
            <div class="flex items-center gap-2">
              <Icon name="lucide:key" class="h-4 w-4 text-muted-foreground" />
              <span>{{ selectedRole?.permissions?.length || 0 }} permissions</span>
            </div>
          </div>
          
          <Separator />
          
          <div class="space-y-2">
            <h4 class="text-sm font-medium">Assigned Permissions</h4>
            <div v-if="selectedRole?.permissions && selectedRole.permissions.length > 0" class="flex flex-wrap gap-2">
              <span 
                v-for="perm in selectedRole.permissions" 
                :key="perm.permission.id"
                class="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground"
              >
                {{ perm.permission.name }}
              </span>
            </div>
            <p v-else class="text-sm text-muted-foreground">No permissions assigned to this role</p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="showViewDialog = false">
            Close
          </Button>
          <Button @click="showViewDialog = false; openEditDialog(selectedRole!)">
            <Icon name="lucide:pencil" class="mr-2 h-4 w-4" />
            Edit Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
