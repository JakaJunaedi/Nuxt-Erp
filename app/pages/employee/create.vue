<script setup lang="ts">
const router = useRouter()
const { createEmployee } = useEmployees()
const { getJabatan } = useJabatan()
const { getUsers } = useUsers()

// State
const jabatanList = ref([])
const usersList = ref([])
const loading = ref(false)
const error = ref('')

const form = ref({
  employeeCode: '',
  name: '',
  email: '',
  phone: '',
  status: 'PROBATION',
  joinDate: new Date().toISOString().split('T')[0],
  resignDate: '',
  jabatanId: '',
  userId: ''
})

// Fetch data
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
  loading.value = true
  error.value = ''
  
  try {
    const data: any = {
      employeeCode: form.value.employeeCode,
      name: form.value.name,
      status: form.value.status,
      joinDate: form.value.joinDate,
      jabatanId: form.value.jabatanId
    }
    
    if (form.value.email) data.email = form.value.email
    if (form.value.phone) data.phone = form.value.phone
    if (form.value.resignDate) data.resignDate = form.value.resignDate
    if (form.value.userId && form.value.userId !== 'none') data.userId = form.value.userId
    
    await createEmployee(data)
    
    // Navigate back to employee list after successful creation
    router.push('/employee')
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to create employee'
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push('/employee')
}

// Initial load
onMounted(() => {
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
            <h1 class="text-3xl font-bold tracking-tight">Add New Employee</h1>
            <p class="text-muted-foreground mt-1">Enter employee information to add them to the system</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Form Card -->
    <Card class="max-w-4xl">
      <CardHeader>
        <CardTitle>Employee Information</CardTitle>
        <CardDescription>Fill in the details below to create a new employee record</CardDescription>
      </CardHeader>
      <CardContent>
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Basic Information -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold">Basic Information</h3>
            
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="employeeCode">Employee Code *</Label>
                <Input
                  id="employeeCode"
                  v-model="form.employeeCode"
                  placeholder="EMP001"
                  required
                />
              </div>
              
              <div class="space-y-2">
                <Label for="name">Full Name *</Label>
                <Input
                  id="name"
                  v-model="form.name"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="email">Email</Label>
                <Input
                  id="email"
                  v-model="form.email"
                  type="email"
                  placeholder="john@company.com"
                />
              </div>
              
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
                <Label for="jabatan">Position *</Label>
                <Select v-model="form.jabatanId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select position" />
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
                <Label for="status">Status *</Label>
                <Select v-model="form.status" required>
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
                <Label for="joinDate">Join Date *</Label>
                <Input
                  id="joinDate"
                  v-model="form.joinDate"
                  type="date"
                  required
                />
              </div>
              
              <div class="space-y-2">
                <Label for="resignDate">Resign Date (Optional)</Label>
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
              Create Employee
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>