<!-- EmployeeEditDialog.vue -->
<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Edit Employee</DialogTitle>
        <DialogDescription>
          Update employee information.
        </DialogDescription>
      </DialogHeader>
      
      <form v-if="employee" @submit.prevent="handleSubmit" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
            <Label>Employee Code</Label>
            <Input :value="employee.employeeCode" disabled />
          </div>
          
          <div class="space-y-2">
            <Label for="edit-name">Full Name</Label>
            <Input
              id="edit-name"
              v-model="form.name"
              placeholder="John Doe"
            />
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
            <Label for="edit-email">Email</Label>
            <Input
              id="edit-email"
              v-model="form.email"
              type="email"
            />
          </div>
          
          <div class="space-y-2">
            <Label for="edit-phone">Phone</Label>
            <Input
              id="edit-phone"
              v-model="form.phone"
            />
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
            <Label for="edit-jabatan">Position</Label>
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
            <Label for="edit-status">Status</Label>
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
            <Label for="edit-joinDate">Join Date</Label>
            <Input
              id="edit-joinDate"
              v-model="form.joinDate"
              type="date"
            />
          </div>
          
          <div class="space-y-2">
            <Label for="edit-resignDate">Resign Date</Label>
            <Input
              id="edit-resignDate"
              v-model="form.resignDate"
              type="date"
            />
          </div>
        </div>
        
        <div class="space-y-2">
          <Label for="edit-userId">Link to User (Optional)</Label>
          <Select v-model="form.userId">
            <SelectTrigger>
              <SelectValue placeholder="Select user account" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">No user link</SelectItem>
              <SelectItem
                v-for="user in usersList"
                :key="user.id"
                :value="user.id"
              >
                {{ user.name }} ({{ user.email }})
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div v-if="error" class="rounded-md bg-destructive/10 p-3">
          <p class="text-sm text-destructive">{{ error }}</p>
        </div>
        
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            @click="emit('update:open', false)"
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
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import type { EmployeeWithRelations } from '~/types/employee'

interface Props {
  open: boolean
  employee: EmployeeWithRelations | null
  jabatanList: any[]
  usersList?: any[]
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { updateEmployee } = useEmployees()
const { getUsers } = useUsers()

const usersList = ref<any[]>([])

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

const loading = ref(false)
const error = ref('')

const handleSubmit = async () => {
  if (!props.employee) return
  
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
    if (form.value.userId !== undefined) data.userId = form.value.userId || null
    
    await updateEmployee(props.employee.id, data)
    emit('success')
    emit('update:open', false)
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to update employee'
  } finally {
    loading.value = false
  }
}

watch(() => props.open, async (isOpen) => {
  if (isOpen && props.employee) {
    form.value = {
      name: props.employee.name,
      email: props.employee.email || '',
      phone: props.employee.phone || '',
      status: props.employee.status,
      joinDate: new Date(props.employee.joinDate).toISOString().split('T')[0],
      resignDate: props.employee.resignDate 
        ? new Date(props.employee.resignDate).toISOString().split('T')[0]
        : '',
      jabatanId: props.employee.jabatanId,
      userId: props.employee.userId || ''
    }
    
    // Fetch users list if not provided via props
    if (!props.usersList || props.usersList.length === 0) {
      try {
        const response = await getUsers({ limit: 100 })
        usersList.value = response.data
      } catch (e) {
        console.error('Failed to fetch users:', e)
      }
    } else {
      usersList.value = props.usersList
    }
  }
})
</script>