<script setup lang="ts">
import type { JabatanWithCount } from '~~/types/jabatan'

const router = useRouter()
const { getJabatan, createJabatan, updateJabatan, deleteJabatan } = useJabatan()

// State
const jabatanList = ref<JabatanWithCount[]>([])
const loading = ref(false)
const searchQuery = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const sortKey = ref('level')
const sortOrder = ref<'asc' | 'desc'>('asc')

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1
})

// Dialog state
const showCreateDialog = ref(false)
const showEditDialog = ref(false)
const selectedJabatan = ref<JabatanWithCount | null>(null)
const dialogLoading = ref(false)
const dialogError = ref('')

const createForm = ref({
  name: '',
  level: 1
})

const editForm = ref({
  name: '',
  level: 1
})

// Computed
const stats = computed(() => ({
  total: pagination.value.total,
  levels: [...new Set(jabatanList.value.map(j => j.level))].length,
  totalEmployees: jabatanList.value.reduce((acc, j) => acc + (j._count?.employees || 0), 0)
}))

// Fetch data from API
const fetchJabatan = async () => {
  loading.value = true
  try {
    const response = await getJabatan({
      page: currentPage.value,
      limit: itemsPerPage.value,
      search: searchQuery.value || undefined
    })
    
    jabatanList.value = response.data
    // API returns pagination in a nested object
    if (response.pagination) {
      pagination.value = {
        page: response.pagination.page,
        limit: response.pagination.limit,
        total: response.pagination.total,
        totalPages: response.pagination.totalPages
      }
    } else {
      // Fallback for flat response structure
      pagination.value = {
        page: response.page || 1,
        limit: response.limit || 10,
        total: response.total || jabatanList.value.length,
        totalPages: response.totalPages || 1
      }
    }
    
    // Sort locally
    sortJabatan()
  } catch (error) {
    console.error('Failed to fetch jabatan:', error)
  } finally {
    loading.value = false
  }
}

const sortJabatan = () => {
  jabatanList.value.sort((a, b) => {
    let aVal = a[sortKey.value]
    let bVal = b[sortKey.value]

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
  sortJabatan()
}

const resetFilters = () => {
  searchQuery.value = ''
  currentPage.value = 1
  fetchJabatan()
}

const changePage = (page: number) => {
  currentPage.value = page
  fetchJabatan()
}

const openCreateDialog = () => {
  createForm.value = { name: '', level: 1 }
  dialogError.value = ''
  showCreateDialog.value = true
}

const openEditDialog = (jabatan: JabatanWithCount) => {
  selectedJabatan.value = jabatan
  editForm.value = {
    name: jabatan.name,
    level: jabatan.level
  }
  dialogError.value = ''
  showEditDialog.value = true
}

const handleCreate = async () => {
  if (!createForm.value.name.trim()) {
    dialogError.value = 'Name is required'
    return
  }
  
  dialogLoading.value = true
  dialogError.value = ''
  
  try {
    await createJabatan({
      name: createForm.value.name.trim(),
      level: createForm.value.level
    })
    showCreateDialog.value = false
    await fetchJabatan()
  } catch (error: any) {
    dialogError.value = error.data?.message || 'Failed to create position'
  } finally {
    dialogLoading.value = false
  }
}

const handleUpdate = async () => {
  if (!selectedJabatan.value) return
  if (!editForm.value.name.trim()) {
    dialogError.value = 'Name is required'
    return
  }
  
  dialogLoading.value = true
  dialogError.value = ''
  
  try {
    await updateJabatan(selectedJabatan.value.id, {
      name: editForm.value.name.trim(),
      level: editForm.value.level
    })
    showEditDialog.value = false
    await fetchJabatan()
  } catch (error: any) {
    dialogError.value = error.data?.message || 'Failed to update position'
  } finally {
    dialogLoading.value = false
  }
}

const handleDelete = async (jabatan: JabatanWithCount) => {
  if (jabatan._count?.employees && jabatan._count.employees > 0) {
    alert(`Cannot delete "${jabatan.name}" because it has ${jabatan._count.employees} employees assigned.`)
    return
  }
  
  if (confirm(`Are you sure you want to delete "${jabatan.name}"?`)) {
    try {
      await deleteJabatan(jabatan.id)
      await fetchJabatan()
    } catch (error: any) {
      alert(error.data?.message || 'Failed to delete position')
    }
  }
}

// Watch filters
watch([searchQuery], () => {
  currentPage.value = 1
  fetchJabatan()
}, { debounce: 300 })

// Initial load
onMounted(() => {
  fetchJabatan()
})
</script>

<template>
  <div class="w-full space-y-6 p-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight">Organization Structure</h1>
        <p class="text-muted-foreground mt-1">Manage positions and job levels</p>
      </div>
      <Button @click="openCreateDialog">
        <Icon name="lucide:plus" class="mr-2 h-4 w-4" />
        Add Position
      </Button>
    </div>

    <!-- Stats Cards -->
    <div class="grid gap-4 md:grid-cols-3">
      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Total Positions</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.total }}</h3>
            </div>
            <div class="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Icon name="lucide:briefcase" class="h-6 w-6 text-blue-600 dark:text-blue-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Job Levels</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.levels }}</h3>
            </div>
            <div class="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Icon name="lucide:layers" class="h-6 w-6 text-purple-600 dark:text-purple-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Total Employees</p>
              <h3 class="text-2xl font-bold mt-1">{{ stats.totalEmployees }}</h3>
            </div>
            <div class="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Icon name="lucide:users" class="h-6 w-6 text-green-600 dark:text-green-300" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Filters -->
    <Card>
      <CardContent class="p-6">
        <div class="flex gap-4">
          <!-- Search -->
          <div class="flex-1">
            <div class="relative">
              <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="Search positions..."
                class="pl-9"
              />
            </div>
          </div>

          <!-- Reset Button -->
          <Button variant="outline" @click="resetFilters">
            <Icon name="lucide:x" class="h-4 w-4 mr-2" />
            Reset
          </Button>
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
                  <button @click="handleSort('name')" class="flex items-center gap-2 font-semibold text-sm hover:text-primary">
                    Position Name
                    <Icon 
                      name="lucide:arrow-up-down" 
                      class="h-4 w-4"
                      :class="sortKey === 'name' ? 'text-primary' : 'text-muted-foreground'"
                    />
                  </button>
                </th>
                <th class="px-6 py-4 text-left">
                  <button @click="handleSort('level')" class="flex items-center gap-2 font-semibold text-sm hover:text-primary">
                    Level
                    <Icon 
                      name="lucide:arrow-up-down" 
                      class="h-4 w-4"
                      :class="sortKey === 'level' ? 'text-primary' : 'text-muted-foreground'"
                    />
                  </button>
                </th>
                <th class="px-6 py-4 text-left font-semibold text-sm">Employees</th>
                <th class="px-6 py-4 text-right font-semibold text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="jabatanList.length === 0">
                <td colspan="4" class="px-6 py-12 text-center text-muted-foreground">
                  <div class="flex flex-col items-center gap-2">
                    <Icon name="lucide:inbox" class="h-12 w-12 text-muted-foreground/50" />
                    <p>No positions found</p>
                    <Button variant="outline" size="sm" @click="openCreateDialog">
                      Add First Position
                    </Button>
                  </div>
                </td>
              </tr>
              <tr 
                v-for="jabatan in jabatanList" 
                :key="jabatan.id"
                class="border-b hover:bg-muted/50 transition-colors"
              >
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="p-2 bg-primary/10 rounded-lg">
                      <Icon name="lucide:briefcase" class="h-5 w-5 text-primary" />
                    </div>
                    <span class="font-medium">{{ jabatan.name }}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                    Level {{ jabatan.level }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span class="text-sm">
                    {{ jabatan._count?.employees || 0 }} employees
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" @click="openEditDialog(jabatan)">
                      <Icon name="lucide:pencil" class="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      @click="handleDelete(jabatan)"
                      :disabled="jabatan._count?.employees && jabatan._count.employees > 0"
                    >
                      <Icon name="lucide:trash-2" class="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="!loading && jabatanList.length > 0" class="flex items-center justify-between px-6 py-4 border-t">
          <div class="text-sm text-muted-foreground">
            Showing {{ ((pagination.page - 1) * pagination.limit) + 1 }} to 
            {{ Math.min(pagination.page * pagination.limit, pagination.total) }} of 
            {{ pagination.total }} positions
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

    <!-- Create Dialog -->
    <Dialog v-model:open="showCreateDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Position</DialogTitle>
          <DialogDescription>Create a new job position in your organization</DialogDescription>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label for="create-name">Position Name</Label>
            <Input
              id="create-name"
              v-model="createForm.name"
              placeholder="e.g. IT Manager"
            />
          </div>
          
          <div class="space-y-2">
            <Label for="create-level">Level</Label>
            <Input
              id="create-level"
              v-model.number="createForm.level"
              type="number"
              min="1"
              max="20"
            />
            <p class="text-xs text-muted-foreground">Higher level = higher position in hierarchy</p>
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
            Create Position
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- Edit Dialog -->
    <Dialog v-model:open="showEditDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Position</DialogTitle>
          <DialogDescription>Update position details</DialogDescription>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label for="edit-name">Position Name</Label>
            <Input
              id="edit-name"
              v-model="editForm.name"
              placeholder="e.g. IT Manager"
            />
          </div>
          
          <div class="space-y-2">
            <Label for="edit-level">Level</Label>
            <Input
              id="edit-level"
              v-model.number="editForm.level"
              type="number"
              min="1"
              max="20"
            />
            <p class="text-xs text-muted-foreground">Higher level = higher position in hierarchy</p>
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
            Update Position
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>