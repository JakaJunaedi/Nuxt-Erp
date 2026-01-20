<script setup lang="ts">
import type { UserWithRelations } from '~~/types/user'
import UserTable from '~/components/users/UserTable.vue'
import UserCreateDialog from '~/components/users/UserCreateDialog.vue'
import UserStatsCard from '~/components/users/UserStatsCard.vue'
import UserViewDialog from '~/components/users/UserViewDialog.vue'
import UserEditDialog from '~/components/users/UserEditDialog.vue'

const { getUsers } = useUsers()

// State
const users = ref<UserWithRelations[]>([])
const loading = ref(false)
const error = ref('')
const searchQuery = ref('')
const filterRole = ref('all')
const filterStatus = ref('all')
const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1
})

// Dialogs
const showCreateDialog = ref(false)
const showEditDialog = ref(false)
const showViewDialog = ref(false)
const selectedUser = ref<UserWithRelations | null>(null)

// Computed
const stats = computed(() => {
  const total = users.value.length
  const withEmployee = users.value.filter(u => u.employee).length
  const rolesAssigned = users.value.reduce((sum, u) => sum + u.roles.length, 0)
  
  return {
    total: pagination.value.total,
    active: total,
    withEmployee,
    rolesAssigned,
    trend: 12.3
  }
})

const filteredUsers = computed(() => {
  let result = users.value

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(u =>
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query)
    )
  }

  // Role filter
  if (filterRole.value !== 'all') {
    result = result.filter(u =>
      u.roles.some(r => r.role.name === filterRole.value)
    )
  }

  // Status filter
  if (filterStatus.value === 'with-employee') {
    result = result.filter(u => u.employee !== null)
  } else if (filterStatus.value === 'without-employee') {
    result = result.filter(u => u.employee === null)
  }

  return result
})

const startIndex = computed(() => {
  return (pagination.value.page - 1) * pagination.value.limit + 1
})

const endIndex = computed(() => {
  return Math.min(
    pagination.value.page * pagination.value.limit,
    pagination.value.total
  )
})

const visiblePages = computed(() => {
  const current = pagination.value.page
  const total = pagination.value.totalPages
  const delta = 2
  const range = []
  const rangeWithDots = []

  for (
    let i = Math.max(2, current - delta);
    i <= Math.min(total - 1, current + delta);
    i++
  ) {
    range.push(i)
  }

  if (current - delta > 2) {
    rangeWithDots.push(1, '...')
  } else {
    rangeWithDots.push(1)
  }

  rangeWithDots.push(...range)

  if (current + delta < total - 1) {
    rangeWithDots.push('...', total)
  } else if (total > 1) {
    rangeWithDots.push(total)
  }

  return rangeWithDots.filter(p => p !== 1 || total > 1)
})

// Methods
const fetchUsers = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await getUsers({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: searchQuery.value
    })
    
    users.value = response.data
    pagination.value = response.pagination
  } catch (e: any) {
    error.value = e.message || 'Failed to fetch users'
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  fetchUsers()
}

const changePage = (page: number) => {
  pagination.value.page = page
  fetchUsers()
}

const handleEdit = (user: UserWithRelations) => {
  selectedUser.value = user
  showEditDialog.value = true
}

const handleDelete = async (user: UserWithRelations) => {
  if (confirm(`Are you sure you want to delete ${user.name}?`)) {
    // Implement delete logic
    await refreshData()
  }
}

const handleView = (user: UserWithRelations) => {
  selectedUser.value = user
  showViewDialog.value = true
}

const handleCreateSuccess = () => {
  showCreateDialog.value = false
  refreshData()
}

const handleEditSuccess = () => {
  showEditDialog.value = false
  refreshData()
}

// Watch search query
watch(searchQuery, () => {
  pagination.value.page = 1
  fetchUsers()
})

// Initial load
onMounted(() => {
  fetchUsers()
})
</script>

<template>
  <div class="w-full flex flex-col gap-6 p-6">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">User Management</h1>
        <p class="text-muted-foreground mt-1">Manage system users and their roles</p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" @click="refreshData">
          <Icon name="lucide:refresh-cw" class="mr-2 h-4 w-4" />
          Refresh
        </Button>
        <Button @click="showCreateDialog = true">
          <Icon name="lucide:plus" class="mr-2 h-4 w-4" />
          Add User
        </Button>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <UserStatsCard
        title="Total Users"
        :value="stats.total"
        :trend="stats.trend"
        icon="lucide:users"
        color="blue"
      />
      <UserStatsCard
        title="Active Users"
        :value="stats.active"
        icon="lucide:user-check"
        color="green"
      />
      <UserStatsCard
        title="With Employees"
        :value="stats.withEmployee"
        icon="lucide:briefcase"
        color="purple"
      />
      <UserStatsCard
        title="Roles Assigned"
        :value="stats.rolesAssigned"
        icon="lucide:shield"
        color="orange"
      />
    </div>

    <!-- Filters -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap gap-4">
          <div class="flex-1 min-w-[200px]">
            <Input
              v-model="searchQuery"
              placeholder="Search users..."
              class="w-full"
            >
              <template #prefix>
                <Icon name="lucide:search" class="h-4 w-4 text-muted-foreground" />
              </template>
            </Input>
          </div>
          <Select v-model="filterRole" class="w-[180px]">
            <SelectTrigger>
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
              <SelectItem value="HR_MANAGER">HR Manager</SelectItem>
              <SelectItem value="HR_STAFF">HR Staff</SelectItem>
              <SelectItem value="EMPLOYEE">Employee</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="filterStatus" class="w-[180px]">
            <SelectTrigger>
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="with-employee">With Employee</SelectItem>
              <SelectItem value="without-employee">Without Employee</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>

    <!-- Users Table -->
    <Card>
      <CardHeader>
        <CardTitle>All Users</CardTitle>
        <CardDescription>
          A list of all users in the system
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-12">
          <Icon name="lucide:loader-2" class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>

        <div v-else-if="error" class="text-center py-12">
          <p class="text-destructive">{{ error }}</p>
          <Button @click="refreshData" variant="outline" class="mt-4">
            Try Again
          </Button>
        </div>

        <div v-else>
          <UserTable
            :users="filteredUsers"
            @edit="handleEdit"
            @delete="handleDelete"
            @view="handleView"
          />

          <!-- Pagination -->
          <div class="flex items-center justify-between mt-6">
            <p class="text-sm text-muted-foreground">
              Showing {{ startIndex }} to {{ endIndex }} of {{ pagination.total }} users
            </p>
            <div class="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.page === 1"
                @click="changePage(pagination.page - 1)"
              >
                <Icon name="lucide:chevron-left" class="h-4 w-4" />
                Previous
              </Button>
              <div class="flex items-center gap-1">
                <Button
                  v-for="page in visiblePages"
                  :key="page"
                  :variant="page === pagination.page ? 'default' : 'outline'"
                  size="sm"
                  @click="changePage(page)"
                >
                  {{ page }}
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                :disabled="pagination.page === pagination.totalPages"
                @click="changePage(pagination.page + 1)"
              >
                Next
                <Icon name="lucide:chevron-right" class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Dialogs -->
    <UserCreateDialog
      v-model:open="showCreateDialog"
      @success="handleCreateSuccess"
    />
    
    <UserEditDialog
      v-model:open="showEditDialog"
      :user="selectedUser"
      @success="handleEditSuccess"
    />
    
    <UserViewDialog
      v-model:open="showViewDialog"
      :user="selectedUser"
    />
  </div>
</template>