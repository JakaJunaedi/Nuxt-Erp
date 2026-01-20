<script setup lang="ts">
import type { EmployeeWithRelations } from '~~/types/employee'

const route = useRoute()
const { getEmployee, updateEmployee } = useEmployees()
const { getJabatan } = useJabatan()
const { getUsers } = useUsers()

// State
const employee = ref<EmployeeWithRelations | null>(null)
const jabatanList = ref([])
const usersList = ref([])
const loading = ref(false)
const fetchLoading = ref(true)
const error = ref('')

const form = ref({
  name: '',
  email: '',
  phone: '',
  status: '',
  joinDate: '',
  resignDate: '',
  jabatanId: '',
  userId: ''
})

// Fetch employee data
const fetchEmployee = async () => {
  const id = route.params.id as string
  fetchLoading.value = true
  
  try {
    const response = await getEmployee(id)
    employee.value = response.data
    
    // Populate form
    form.value = {
      name: employee.value.name,
      email: employee.value.email || '',
      phone: employee.value.phone || '',
      status: employee.value.status,
      joinDate: new Date(employee.value.joinDate).toISOString().split('T')[0],
      resignDate: employee.value.resignDate 
        ? new Date(employee.value.resignDate).toISOString().split('T')[0]
        : '',
      jabatanId: employee.value.jabatanId,
      userId: employee.value.userId || 'none'
    }
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to fetch employee'
  } finally {
    fetchLoading.value = false
  }
}

const fetchJabatan = async () => {
  try {
    const response = await getJabatan({ limit: 100 })
    jabatanList.value = response.data
  } catch (e) {
    console.error('Failed to fetch jabatan:', e)
  }
}

const fetchUsers = async () => {
  try {
    const response = await getUsers({ limit: 100 })
    usersList.value = response.data
  } catch (e) {
    console.error('Failed to fetch users:', e)
  }
}

const handleSubmit = async () => {
  if (!employee.value) return
  
  loading.value = true
  error.value = ''
  
  try {
    const data: any = {}
    if (form.value.name) data.name = form.value.name
    if (form.value.email) data.email = form.value.email
    if (form.value.phone) data.phone = form.value.phone
    if (form.value.status) data.status = form.value.status
    if (form.value.joinDate) data.joinDate = form.value.joinDate
    if (form.value.resignDate) data.resignDate = form.value.resignDate
    if (form.value.jabatanId) data.jabatanId = form.value.jabatanId
    if (form.value.userId && form.value.userId !== 'none') data.userId = form.value.userId
    else data.userId = null
    
    await updateEmployee(employee.value.id, data)
    
    // Navigate back to employee list
    await navigateTo('/employee')
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to update employee'
  } finally {
    loading.value = false
  }
}

const handleCancel = async () => {
  await navigateTo('/employee')
}

// Initial load
onMounted(() => {
  fetchEmployee()
  fetchJabatan()
  fetchUsers()
})
</script>

<template>
  <div class="w-full flex flex-col gap-6 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <div class="flex items-center gap-2">
          <Button variant="ghost" size="icon" @click="handleCancel">
            <Icon name="lucide:arrow-left" class="h-5 w-5" />
          </Button>
          <div>
            <h1 class="text-3xl font-bold tracking-tight">Edit Employee</h1>
            <p class="text-muted-foreground mt-1">
              {{ employee ? `Update information for ${employee.name}` : 'Loading...' }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="fetchLoading" class="flex justify-center py-12">
      <Icon name="lucide:loader-2" class="h-8 w-8 animate-spin text-muted-foreground" />
    </div>

    <!-- Error State -->
    <div v-else-if="error && !employee" class="text-center py-12">
      <p class="text-destructive">{{ error }}</p>
      <Button @click="handleCancel" variant="outline" class="mt-4">
        Back to Employees
      </Button>
    </div>

    <!-- Form Card -->
    <Card v-else-if="employee" class="max-w-4xl">
      <CardHeader>
        <CardTitle>Employee Information</CardTitle>
        <CardDescription>
          Update employee details below. Employee Code: {{ employee.employeeCode }}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Basic Information -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold">Basic Information</h3>
            
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="name">Full Name</Label>
                <Input
                  id="name"
                  v-model="form.name"
                  placeholder="John Doe"
                />
              </div>
              
              <div class="space-y-2">
                <Label for="email">Email</Label>
                <Input
                  id="email"
                  v-model="form.email"
                  type="email"
                  placeholder="john@company.com"
                />
              </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="phone">Phone</Label>
                <Input
                  id="phone"
                  v-model="form.phone"
                  placeholder="+62812345678"
                />
              </div>
            </div>
          </div>

          <Separator />

          <!-- Employment Details -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold">Employment Details</h3>
            
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="jabatan">Position</Label>
                <Select v-model="form.jabatanId">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="jabatan in jabatanList"
                      :key="jabatan.id"
                      :value="jabatan.id"
                    >
                      {{ jabatan.name }} (Level {{ jabatan.level }})
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div class="space-y-2">
                <Label for="status">Status</Label>
                <Select v-model="form.status">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PROBATION">Probation</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="RESIGNED">Resigned</SelectItem>
                    <SelectItem value="TERMINATED">Terminated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="joinDate">Join Date</Label>
                <Input
                  id="joinDate"
                  v-model="form.joinDate"
                  type="date"
                />
              </div>
              
              <div class="space-y-2">
                <Label for="resignDate">Resign Date</Label>
                <Input
                  id="resignDate"
                  v-model="form.resignDate"
                  type="date"
                />
              </div>
            </div>
          </div>

          <Separator />

          <!-- User Account Link -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold">User Account</h3>
            
            <div class="space-y-2">
              <Label for="userId">Link to User (Optional)</Label>
              <Select v-model="form.userId">
                <SelectTrigger>
                  <SelectValue placeholder="Select user account" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No user link</SelectItem>
                  <SelectItem
                    v-for="user in usersList"
                    :key="user.id"
                    :value="user.id"
                  >
                    {{ user.name }} ({{ user.email }})
                  </SelectItem>
                </SelectContent>
              </Select>
              <p class="text-sm text-muted-foreground">
                Link this employee to a user account for system access
              </p>
            </div>
          </div>
          
          <div v-if="error" class="rounded-md bg-destructive/10 p-3">
            <p class="text-sm text-destructive">{{ error }}</p>
          </div>
          
          <!-- Actions -->
          <div class="flex items-center justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              @click="handleCancel"
              :disabled="loading"
            >
              Cancel
            </Button>
            <Button type="submit" :disabled="loading">
              <Icon
                v-if="loading"
                name="lucide:loader-2"
                class="mr-2 h-4 w-4 animate-spin"
              />
              Update Employee
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
