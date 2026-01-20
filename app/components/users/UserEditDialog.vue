<!-- UserEditDialog.vue -->
<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>Edit User</DialogTitle>
        <DialogDescription>
          Update user information and roles.
        </DialogDescription>
      </DialogHeader>
      
      <form v-if="user" @submit.prevent="handleSubmit" class="space-y-4">
        <div class="space-y-2">
          <Label for="edit-name">Name</Label>
          <Input
            id="edit-name"
            v-model="form.name"
            placeholder="John Doe"
          />
        </div>
        
        <div class="space-y-2">
          <Label for="edit-email">Email</Label>
          <Input
            id="edit-email"
            v-model="form.email"
            type="email"
            placeholder="john@example.com"
          />
        </div>
        
        <div class="space-y-2">
          <Label for="edit-password">New Password (optional)</Label>
          <Input
            id="edit-password"
            v-model="form.password"
            type="password"
            placeholder="Leave blank to keep current"
          />
        </div>
        
        <div class="space-y-2">
          <Label>Roles</Label>
          <Select v-model="selectedRole">
            <SelectTrigger>
              <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="role in availableRoles"
                :key="role.id"
                :value="role.id"
              >
                {{ formatRoleName(role.name) }}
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
            Update User
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import type { UserWithRelations } from '~/types/user'

interface Props {
  open: boolean
  user: UserWithRelations | null
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { updateUser } = useUsers()
const { getRoles } = useRoles()

const form = ref({
  name: '',
  email: '',
  password: ''
})

const selectedRole = ref('')
const availableRoles = ref([])
const loading = ref(false)
const error = ref('')

const formatRoleName = (role: string) => {
  return role
    .split('_')
    .map(word => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ')
}

const handleSubmit = async () => {
  if (!props.user) return
  
  loading.value = true
  error.value = ''
  
  try {
    const updateData: any = {}
    if (form.value.name) updateData.name = form.value.name
    if (form.value.email) updateData.email = form.value.email
    if (form.value.password) updateData.password = form.value.password
    if (selectedRole.value) updateData.roleIds = [selectedRole.value]
    
    await updateUser(props.user.id, updateData)
    emit('success')
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to update user'
  } finally {
    loading.value = false
  }
}

const fetchRoles = async () => {
  try {
    const response = await getRoles()
    availableRoles.value = response.data
  } catch (e) {
    console.error('Failed to fetch roles:', e)
  }
}

watch(() => props.open, (isOpen) => {
  if (isOpen && props.user) {
    form.value = {
      name: props.user.name,
      email: props.user.email,
      password: ''
    }
    selectedRole.value = props.user.roles[0]?.roleId || ''
    fetchRoles()
  }
})
</script>
