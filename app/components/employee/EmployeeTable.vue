<script setup lang="ts">
const router = useRouter()

// Sample data - replace with your actual API call
const allEmployees = ref([
  {
    id: '1',
    employeeCode: 'EMP001',
    name: 'John Doe',
    email: 'john.doe@company.com',
    phone: '+62812345678',
    status: 'ACTIVE',
    joinDate: '2023-01-15',
    jabatan: { name: 'Senior Developer', level: 5 },
    department: 'Engineering'
  },
  {
    id: '2',
    employeeCode: 'EMP002',
    name: 'Jane Smith',
    email: 'jane.smith@company.com',
    phone: '+62823456789',
    status: 'ACTIVE',
    joinDate: '2023-03-20',
    jabatan: { name: 'Product Manager', level: 6 },
    department: 'Product'
  },
  {
    id: '3',
    employeeCode: 'EMP003',
    name: 'Bob Wilson',
    email: 'bob.wilson@company.com',
    phone: '+62834567890',
    status: 'PROBATION',
    joinDate: '2024-11-01',
    jabatan: { name: 'Junior Developer', level: 2 },
    department: 'Engineering'
  },
  {
    id: '4',
    employeeCode: 'EMP004',
    name: 'Alice Brown',
    email: 'alice.brown@company.com',
    phone: '+62845678901',
    status: 'ACTIVE',
    joinDate: '2022-06-10',
    jabatan: { name: 'HR Manager', level: 7 },
    department: 'Human Resources'
  },
  {
    id: '5',
    employeeCode: 'EMP005',
    name: 'Charlie Davis',
    email: 'charlie.davis@company.com',
    phone: '+62856789012',
    status: 'RESIGNED',
    joinDate: '2021-08-15',
    jabatan: { name: 'Marketing Specialist', level: 4 },
    department: 'Marketing'
  }
])

// State
const searchQuery = ref('')
const statusFilter = ref('all')
const departmentFilter = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const sortKey = ref('name')
const sortOrder = ref<'asc' | 'desc'>('asc')

// Computed
const departments = computed(() => {
  const depts = new Set(allEmployees.value.map(e => e.department))
  return Array.from(depts).sort()
})

const filteredEmployees = computed(() => {
  let result = allEmployees.value

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(emp =>
      emp.name.toLowerCase().includes(query) ||
      emp.email.toLowerCase().includes(query) ||
      emp.employeeCode.toLowerCase().includes(query)
    )
  }

  // Status filter
  if (statusFilter.value !== 'all') {
    result = result.filter(emp => emp.status === statusFilter.value)
  }

  // Department filter
  if (departmentFilter.value !== 'all') {
    result = result.filter(emp => emp.department === departmentFilter.value)
  }

  // Sorting
  result.sort((a, b) => {
    let aVal = a[sortKey.value]
    let bVal = b[sortKey.value]

    if (sortKey.value === 'jabatan') {
      aVal = a.jabatan.name
      bVal = b.jabatan.name
    }

    if (typeof aVal === 'string') {
      return sortOrder.value === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal)
    }

    return sortOrder.value === 'asc' ? aVal - bVal : bVal - aVal
  })

  return result
})

const paginatedEmployees = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredEmployees.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredEmployees.value.length / itemsPerPage.value)
})

const pageNumbers = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)

  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1)
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  return pages
})

const stats = computed(() => ({
  total: filteredEmployees.value.length,
  active: filteredEmployees.value.filter(e => e.status === 'ACTIVE').length,
  probation: filteredEmployees.value.filter(e => e.status === 'PROBATION').length,
  resigned: filteredEmployees.value.filter(e => e.status === 'RESIGNED').length
}))

// Methods
const handleSort = (key: string) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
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

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const resetFilters = () => {
  searchQuery.value = ''
  statusFilter.value = 'all'
  departmentFilter.value = 'all'
  currentPage.value = 1
}

const viewEmployee = (id: string) => {
  router.push(`/employee/${id}`)
}

const editEmployee = (id: string) => {
  router.push(`/employee/${id}/edit`)
}

const deleteEmployee = (employee: any) => {
  if (confirm(`Are you sure you want to delete ${employee.name}?`)) {
    // Add delete logic here
    console.log('Deleting:', employee.id)
  }
}

watch([searchQuery, statusFilter, departmentFilter], () => {
  currentPage.value = 1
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

          <!-- Department Filter -->
          <div class="md:col-span-3">
            <Select v-model="departmentFilter">
              <SelectTrigger>
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem v-for="dept in departments" :key="dept" :value="dept">
                  {{ dept }}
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
        <div class="overflow-x-auto">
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
                  <button @click="handleSort('department')" class="flex items-center gap-2 font-semibold text-sm hover:text-primary">
                    Department
                    <Icon 
                      name="lucide:arrow-up-down" 
                      class="h-4 w-4"
                      :class="sortKey === 'department' ? 'text-primary' : 'text-muted-foreground'"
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
              <tr v-if="paginatedEmployees.length === 0">
                <td colspan="7" class="px-6 py-12 text-center text-muted-foreground">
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
                v-for="employee in paginatedEmployees" 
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
                  <div>
                    <p class="font-medium text-sm">{{ employee.jabatan.name }}</p>
                    <p class="text-xs text-muted-foreground">Level {{ employee.jabatan.level }}</p>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="text-sm">{{ employee.department }}</span>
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
                    <Button variant="ghost" size="sm" @click="viewEmployee(employee.id)">
                      <Icon name="lucide:eye" class="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" @click="editEmployee(employee.id)">
                      <Icon name="lucide:pencil" class="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" @click="deleteEmployee(employee)">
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
            Showing {{ ((currentPage - 1) * itemsPerPage) + 1 }} to 
            {{ Math.min(currentPage * itemsPerPage, filteredEmployees.length) }} of 
            {{ filteredEmployees.length }} employees
          </div>

          <div class="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage === 1"
              @click="currentPage--"
            >
              <Icon name="lucide:chevron-left" class="h-4 w-4" />
            </Button>

            <Button
              v-for="page in pageNumbers"
              :key="page"
              :variant="currentPage === page ? 'default' : 'outline'"
              size="sm"
              @click="currentPage = page"
            >
              {{ page }}
            </Button>

            <Button
              variant="outline"
              size="sm"
              :disabled="currentPage === totalPages"
              @click="currentPage++"
            >
              <Icon name="lucide:chevron-right" class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>