<script setup lang="ts">
import type { EmployeeWithRelations } from '~/types/employee'

const route = useRoute()
const router = useRouter()
const { getEmployee } = useEmployees()

// State
const employee = ref<EmployeeWithRelations | null>(null)
const loading = ref(true)
const error = ref('')

// Fetch employee data
const fetchEmployee = async () => {
  const id = route.params.id as string
  loading.value = true
  
  try {
    const response = await getEmployee(id)
    employee.value = response.data
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to fetch employee'
  } finally {
    loading.value = false
  }
}

const formatDate = (date: string | null) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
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

const handleBack = () => {
  router.push('/employee')
}

const handleEdit = () => {
  if (employee.value) {
    router.push(`/employee/${employee.value.id}/edit`)
  }
}

// Initial load
onMounted(() => {
  fetchEmployee()
})
</script>

<template>
  <div class="w-full flex flex-col gap-6 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <Button variant="ghost" size="icon" @click="handleBack">
          <Icon name="lucide:arrow-left" class="h-5 w-5" />
        </Button>
        <div>
          <h1 class="text-3xl font-bold tracking-tight">Employee Details</h1>
          <p class="text-muted-foreground mt-1">
            {{ employee ? employee.name : 'Loading...' }}
          </p>
        </div>
      </div>
      <Button v-if="employee" @click="handleEdit">
        <Icon name="lucide:pencil" class="mr-2 h-4 w-4" />
        Edit Employee
      </Button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center py-12">
      <Icon name="lucide:loader-2" class="h-8 w-8 animate-spin text-muted-foreground" />
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="text-center py-12">
      <Icon name="lucide:alert-circle" class="h-12 w-12 text-destructive mx-auto mb-4" />
      <p class="text-destructive">{{ error }}</p>
      <Button @click="handleBack" variant="outline" class="mt-4">
        Back to Employees
      </Button>
    </div>

    <!-- Employee Details -->
    <div v-else-if="employee" class="grid gap-6 md:grid-cols-2">
      <!-- Basic Information -->
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Icon name="lucide:user" class="h-5 w-5" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent class="space-y-4">
          <div class="flex items-center gap-4">
            <div class="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <span class="text-2xl font-bold text-primary">
                {{ employee.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) }}
              </span>
            </div>
            <div>
              <h3 class="text-xl font-semibold">{{ employee.name }}</h3>
              <p class="text-sm text-muted-foreground">{{ employee.employeeCode }}</p>
            </div>
          </div>

          <Separator />

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Email</p>
              <p class="mt-1">{{ employee.email || '-' }}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-muted-foreground">Phone</p>
              <p class="mt-1">{{ employee.phone || '-' }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Employment Details -->
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Icon name="lucide:briefcase" class="h-5 w-5" />
            Employment Details
          </CardTitle>
        </CardHeader>
        <CardContent class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Position</p>
              <p class="mt-1">{{ employee.jabatan?.name || '-' }}</p>
              <p v-if="employee.jabatan" class="text-xs text-muted-foreground">
                Level {{ employee.jabatan.level }}
              </p>
            </div>
            <div>
              <p class="text-sm font-medium text-muted-foreground">Status</p>
              <span 
                :class="getStatusColor(employee.status)" 
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1"
              >
                {{ employee.status }}
              </span>
            </div>
          </div>

          <Separator />

          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Join Date</p>
              <p class="mt-1">{{ formatDate(employee.joinDate) }}</p>
            </div>
            <div>
              <p class="text-sm font-medium text-muted-foreground">Resign Date</p>
              <p class="mt-1">{{ formatDate(employee.resignDate) }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- User Account -->
      <Card v-if="employee.user" class="md:col-span-2">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Icon name="lucide:shield" class="h-5 w-5" />
            Linked User Account
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="flex items-center gap-4">
            <div class="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
              <Icon name="lucide:user" class="h-6 w-6 text-blue-600 dark:text-blue-300" />
            </div>
            <div>
              <p class="font-medium">{{ employee.user.name }}</p>
              <p class="text-sm text-muted-foreground">{{ employee.user.email }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- No User Account -->
      <Card v-else class="md:col-span-2">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Icon name="lucide:shield-off" class="h-5 w-5" />
            User Account
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="flex items-center gap-4 text-muted-foreground">
            <Icon name="lucide:user-x" class="h-8 w-8" />
            <p>No user account linked to this employee</p>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
