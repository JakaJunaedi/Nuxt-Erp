<script setup lang="ts">
import type { EmployeeWithRelations } from '~~/types/employee'

const router = useRouter()
const { getEmployees, deleteEmployee } = useEmployees()
const { getJabatan } = useJabatan()

// State
const employees = ref<EmployeeWithRelations[]>([])
const jabatanList = ref([])
const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('all')
const jabatanFilter = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const sortKey = ref('name')
const sortOrder = ref<'asc' | 'desc'>('asc')

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1
})

// Computed
const stats = computed(() => ({
  total: pagination.value.total,
  active: employees.value.filter(e => e.status === 'ACTIVE').length,
  probation: employees.value.filter(e => e.status === 'PROBATION').length,
  resigned: employees.value.filter(e => e.status === 'RESIGNED').length
}))

// Fetch data from API
const fetchEmployees = async () => {
  loading.value = true
  try {
    const response = await getEmployees({
      page: currentPage.value,
      limit: itemsPerPage.value,
      search: searchQuery.value || undefined,
      status: statusFilter.value !== 'all' ? statusFilter.value : undefined,
      jabatanId: jabatanFilter.value !== 'all' ? jabatanFilter.value : undefined
    })
    
    employees.value = response.data
    pagination.value = response.pagination
    
    // Sort locally
    sortEmployees()
  } catch (error) {
    console.error('Failed to fetch employees:', error)
  } finally {
    loading.value = false
  }
}

const fetchJabatan = async () => {
  try {
    const response = await getJabatan({ limit: 100 })
    jabatanList.value = response.data
  } catch (error) {
    console.error('Failed to fetch jabatan:', error)
  }
}

const sortEmployees = () => {
  employees.value.sort((a, b) => {
    let aVal = a[sortKey.value]
    let bVal = b[sortKey.value]

    if (sortKey.value === 'jabatan') {
      aVal = a.jabatan?.name || ''
      bVal = b.jabatan?.name || ''
    }

    if (typeof aVal === 'string') {
      return sortOrder.value === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal)
    }

    return sortOrder.value === 'asc' ? aVal - bVal : bVal - aVal
  })
}

// Methods
const handleSort = (key: string) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
  sortEmployees()
}

const getStatusColor = (status: string) => {
  const colors = {
    ACTIVE: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    PROBATION: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
    RESIGNED: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    TERMINATED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

const formatDate = (date: string | null) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const resetFilters = () => {
  searchQuery.value = ''
  statusFilter.value = 'all'
  jabatanFilter.value = 'all'
  currentPage.value = 1
  fetchEmployees()
}

const changePage = (page: number) => {
  currentPage.value = page
  fetchEmployees()
}

const viewEmployee = (employee: EmployeeWithRelations) => {
  router.push(`/employee/${employee.id}`)
}

const editEmployee = (employee: EmployeeWithRelations) => {
  router.push(`/employee/${employee.id}/edit`)
}

const handleDelete = async (employee: EmployeeWithRelations) => {
  if (confirm(`Are you sure you want to delete ${employee.name}?`)) {
    try {
      await deleteEmployee(employee.id)
      await fetchEmployees()
    } catch (error) {
      console.error('Failed to delete employee:', error)
      alert('Failed to delete employee')
    }
  }
}

// Watch filters
watch([searchQuery, statusFilter, jabatanFilter], () => {
  currentPage.value = 1
  fetchEmployees()
}, { debounce: 300 })

// Initial load
onMounted(() => {
  fetchEmployees()
  fetchJabatan()
})
</script>

<template>
  <div class="w-full space-y-6 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">Employee Management</h1>
        <p class="text-muted-foreground mt-1">Manage and track all employees</p>
      </div>
      <Button @click="router.push('/employee/create')">
        <Icon name="lucide:plus" class="mr-2 h-4 w-4" />
        Add Employee
      </Button>
    </div>

    <!-- Stats Cards -->
    <div class="grid gap-4 md:grid-cols-4">
      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Total</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.total }}</h3>
            </div>
            <div class="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Icon name="lucide:users" class="h-6 w-6 text-blue-600 dark:text-blue-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Active</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.active }}</h3>
            </div>
            <div class="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Icon name="lucide:user-check" class="h-6 w-6 text-green-600 dark:text-green-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Probation</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.probation }}</h3>
            </div>
            <div class="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
              <Icon name="lucide:clock" class="h-6 w-6 text-orange-600 dark:text-orange-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Resigned</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.resigned }}</h3>
            </div>
            <div class="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Icon name="lucide:user-x" class="h-6 w-6 text-gray-600 dark:text-gray-300" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Filters -->
    <Card>
      <CardContent class="p-6">
        <div class="grid gap-4 md:grid-cols-12">
          <!-- Search -->
          <div class="md:col-span-5">
            <div class="relative">
              <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="Search by name, email, or code..."
                class="pl-9"
              />
            </div>
          </div>

          <!-- Status Filter -->
          <div class="md:col-span-3">
            <Select v-model="statusFilter">
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="PROBATION">Probation</SelectItem>
                <SelectItem value="RESIGNED">Resigned</SelectItem>
                <SelectItem value="TERMINATED">Terminated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Jabatan Filter -->
          <div class="md:col-span-3">
            <Select v-model="jabatanFilter">
              <SelectTrigger>
                <SelectValue placeholder="All Positions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Positions</SelectItem>
                <SelectItem
                  v-for="jabatan in jabatanList"
                  :key="jabatan.id"
                  :value="jabatan.id"
                >
                  {{ jabatan.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Reset Button -->
          <div class="md:col-span-1">
            <Button variant="outline" class="w-full" @click="resetFilters">
              <Icon name="lucide:x" class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Table -->
    <Card>
      <CardContent class="p-0">
        <div v-if="loading" class="flex justify-center py-12">
          <Icon name="lucide:loader-2" class="h-8 w-8 animate-spin text-muted-foreground" />
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead class="border-b bg-muted/50">
              <tr>
                <th class="px-6 py-4 text-left">
                  <button @click="handleSort('employeeCode')" class="flex items-center gap-2 font-semibold text-sm hover:text-primary">
                    Employee Code
                    <Icon 
                      name="lucide:arrow-up-down" 
                      class="h-4 w-4"
                      :class="sortKey === 'employeeCode' ? 'text-primary' : 'text-muted-foreground'"
                    />
                  </button>
                </th>
                <th class="px-6 py-4 text-left">
                  <button @click="handleSort('name')" class="flex items-center gap-2 font-semibold text-sm hover:text-primary">
                    Name
                    <Icon 
                      name="lucide:arrow-up-down" 
                      class="h-4 w-4"
                      :class="sortKey === 'name' ? 'text-primary' : 'text-muted-foreground'"
                    />
                  </button>
                </th>
                <th class="px-6 py-4 text-left">
                  <button @click="handleSort('jabatan')" class="flex items-center gap-2 font-semibold text-sm hover:text-primary">
                    Position
                    <Icon 
                      name="lucide:arrow-up-down" 
                      class="h-4 w-4"
                      :class="sortKey === 'jabatan' ? 'text-primary' : 'text-muted-foreground'"
                    />
                  </button>
                </th>
                <th class="px-6 py-4 text-left">
                  <button @click="handleSort('status')" class="flex items-center gap-2 font-semibold text-sm hover:text-primary">
                    Status
                    <Icon 
                      name="lucide:arrow-up-down" 
                      class="h-4 w-4"
                      :class="sortKey === 'status' ? 'text-primary' : 'text-muted-foreground'"
                    />
                  </button>
                </th>
                <th class="px-6 py-4 text-left">
                  <button @click="handleSort('joinDate')" class="flex items-center gap-2 font-semibold text-sm hover:text-primary">
                    Join Date
                    <Icon 
                      name="lucide:arrow-up-down" 
                      class="h-4 w-4"
                      :class="sortKey === 'joinDate' ? 'text-primary' : 'text-muted-foreground'"
                    />
                  </button>
                </th>
                <th class="px-6 py-4 text-right font-semibold text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="employees.length === 0">
                <td colspan="6" class="px-6 py-12 text-center text-muted-foreground">
                  <div class="flex flex-col items-center gap-2">
                    <Icon name="lucide:inbox" class="h-12 w-12 text-muted-foreground/50" />
                    <p>No employees found</p>
                    <Button variant="outline" size="sm" @click="resetFilters">
                      Reset Filters
                    </Button>
                  </div>
                </td>
              </tr>
              <tr 
                v-for="employee in employees" 
                :key="employee.id"
                class="border-b hover:bg-muted/50 transition-colors"
              >
                <td class="px-6 py-4">
                  <span class="font-mono text-sm font-medium">{{ employee.employeeCode }}</span>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <p class="font-medium">{{ employee.name }}</p>
                    <p class="text-sm text-muted-foreground">{{ employee.email }}</p>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div v-if="employee.jabatan">
                    <p class="font-medium text-sm">{{ employee.jabatan.name }}</p>
                    <p class="text-xs text-muted-foreground">Level {{ employee.jabatan.level }}</p>
                  </div>
                  <span v-else class="text-sm text-muted-foreground">-</span>
                </td>
                <td class="px-6 py-4">
                  <span :class="getStatusColor(employee.status)" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                    {{ employee.status }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span class="text-sm text-muted-foreground">{{ formatDate(employee.joinDate) }}</span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" @click="viewEmployee(employee)">
                      <Icon name="lucide:eye" class="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" @click="editEmployee(employee)">
                      <Icon name="lucide:pencil" class="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleDelete(employee)">
                      <Icon name="lucide:trash-2" class="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="flex items-center justify-between px-6 py-4 border-t">
          <div class="text-sm text-muted-foreground">
            Showing {{ ((pagination.page - 1) * pagination.limit) + 1 }} to 
            {{ Math.min(pagination.page * pagination.limit, pagination.total) }} of 
            {{ pagination.total }} employees
          </div>

          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === 1"
              @click="changePage(pagination.page - 1)"
            >
              <Icon name="lucide:chevron-left" class="h-4 w-4" />
            </Button>

            <Button
              v-for="page in pagination.totalPages"
              :key="page"
              :variant="pagination.page === page ? 'default' : 'outline'"
              size="sm"
              @click="changePage(page)"
              v-show="pagination.totalPages <= 5 || Math.abs(page - pagination.page) <= 2"
            >
              {{ page }}
            </Button>

            <Button
              variant="outline"
              size="sm"
              :disabled="pagination.page === pagination.totalPages"
              @click="changePage(pagination.page + 1)"
            >
              <Icon name="lucide:chevron-right" class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>