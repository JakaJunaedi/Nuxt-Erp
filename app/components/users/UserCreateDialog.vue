<!-- UserCreateDialog.vue -->
<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Create New User</DialogTitle>
        <DialogDescription>
          Add a new user to the system. Fill in the required information below.
        </DialogDescription>
      </DialogHeader>
      
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div class="space-y-2">
          <Label for="name">Name *</Label>
          <Input
            id="name"
            v-model="form.name"
            placeholder="John Doe"
            required
          />
        </div>
        
        <div class="space-y-2">
          <Label for="email">Email *</Label>
          <Input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="john@example.com"
            required
          />
        </div>
        
        <div class="space-y-2">
          <Label for="password">Password *</Label>
          <Input
            id="password"
            v-model="form.password"
            type="password"
            placeholder="••••••••"
            required
          />
        </div>
        
        <div class="space-y-2">
          <Label>Roles</Label>
          <Popover>
            <PopoverTrigger as-child>
              <Button
                variant="outline"
                role="combobox"
                class="w-full justify-between"
              >
                <span v-if="selectedRoles.length === 0" class="text-muted-foreground">
                  Select roles...
                </span>
                <span v-else class="flex gap-1 flex-wrap">
                  <span
                    v-for="roleId in selectedRoles"
                    :key="roleId"
                    class="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs"
                  >
                    {{ getRoleName(roleId) }}
                  </span>
                </span>
                <Icon name="lucide:chevrons-up-down" class="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent class="w-[300px] p-0">
              <Command>
                <CommandInput placeholder="Search roles..." />
                <CommandEmpty>No roles found.</CommandEmpty>
                <CommandList>
                  <CommandGroup>
                    <CommandItem
                      v-for="role in availableRoles"
                      :key="role.id"
                      :value="role.id"
                      @select="toggleRole(role.id)"
                    >
                      <Icon
                        name="lucide:check"
                        :class="[
                          'mr-2 h-4 w-4',
                          selectedRoles.includes(role.id) ? 'opacity-100' : 'opacity-0'
                        ]"
                      />
                      {{ formatRoleName(role.name) }}
                    </CommandItem>
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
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
            Create User
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
interface Props {
  open: boolean
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { register } = useAuth()
const { getRoles } = useRoles()

const form = ref({
  name: '',
  email: '',
  password: ''
})

const selectedRoles = ref<string[]>([])
const availableRoles = ref([])
const loading = ref(false)
const error = ref('')

const formatRoleName = (role: string) => {
  return role
    .split('_')
    .map(word => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ')
}

const getRoleName = (roleId: string) => {
  const role = availableRoles.value.find((r: any) => r.id === roleId)
  return role ? formatRoleName(role.name) : roleId
}

const toggleRole = (roleId: string) => {
  const index = selectedRoles.value.indexOf(roleId)
  if (index === -1) {
    selectedRoles.value.push(roleId)
  } else {
    selectedRoles.value.splice(index, 1)
  }
}

const handleSubmit = async () => {
  loading.value = true
  error.value = ''
  
  try {
    await register({
      ...form.value,
      roleIds: selectedRoles.value
    })
    
    // Reset form
    form.value = { name: '', email: '', password: '' }
    selectedRoles.value = []
    
    emit('success')
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to create user'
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
  if (isOpen) {
    fetchRoles()
  }
})
</script>