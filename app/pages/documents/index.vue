<script setup lang="ts">
// Dummy data for folders
const folders = ref([
  { id: '1', name: 'Employee Records', size: '2.5 GB', date: '2024-01-15', itemCount: 45 },
  { id: '2', name: 'Contracts', size: '1.2 GB', date: '2024-01-10', itemCount: 23 },
  { id: '3', name: 'Policies', size: '850 MB', date: '2024-01-08', itemCount: 12 },
  { id: '4', name: 'Training', size: '3.1 GB', date: '2024-01-05', itemCount: 67 },
  { id: '5', name: 'Reports', size: '500 MB', date: '2024-01-03', itemCount: 34 },
])

// Dummy data for files
const files = ref([
  { id: '1', name: 'Employee_Handbook', type: 'PDF', size: '2.5 MB', date: '2024-01-15', selected: true },
  { id: '2', name: 'Leave_Policy', type: 'DOC', size: '1.2 MB', date: '2024-01-14', selected: true },
  { id: '3', name: 'Salary_Report_Q4', type: 'XLS', size: '3.8 MB', date: '2024-01-12', selected: false },
  { id: '4', name: 'Attendance_Report', type: 'XLS', size: '1.5 MB', date: '2024-01-10', selected: false },
  { id: '5', name: 'Contract_Template', type: 'DOC', size: '500 KB', date: '2024-01-09', selected: true },
  { id: '6', name: 'Performance_Review', type: 'PDF', size: '890 KB', date: '2024-01-08', selected: false },
  { id: '7', name: 'Onboarding_Checklist', type: 'DOC', size: '320 KB', date: '2024-01-07', selected: false },
  { id: '8', name: 'Budget_2024', type: 'XLS', size: '2.1 MB', date: '2024-01-05', selected: false },
])

// Categories
const categories = ref([
  { id: 'all', name: 'All Files', icon: 'lucide:files', count: 50 },
  { id: 'images', name: 'Images', icon: 'lucide:image', count: 12 },
  { id: 'documents', name: 'Documents', icon: 'lucide:file-text', count: 25 },
  { id: 'spreadsheets', name: 'Spreadsheets', icon: 'lucide:table', count: 8 },
  { id: 'presentations', name: 'Presentations', icon: 'lucide:presentation', count: 5 },
])

// State
const selectedCategory = ref('all')
const searchQuery = ref('')
const viewMode = ref<'grid' | 'list'>('grid')
const filterType = ref('all')
const storageUsed = ref(35)

// Computed
const stats = computed(() => ({
  totalFiles: files.value.length,
  totalFolders: folders.value.length,
  totalSize: '8.2 GB',
  storageLimit: '25 GB'
}))

const filteredFiles = computed(() => {
  let result = files.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(f => f.name.toLowerCase().includes(query))
  }
  
  if (filterType.value !== 'all') {
    result = result.filter(f => f.type === filterType.value)
  }
  
  return result
})

// Methods
const getFileTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    PDF: 'bg-red-500',
    DOC: 'bg-blue-500',
    XLS: 'bg-green-500',
    PPT: 'bg-orange-500',
    IMG: 'bg-purple-500',
  }
  return colors[type] || 'bg-gray-500'
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

const toggleFileSelection = (file: any) => {
  file.selected = !file.selected
}
</script>

<template>
  <div class="flex h-full">
    <!-- Sidebar -->
    <div class="w-64 border-r bg-muted/30 p-4 space-y-4 hidden lg:block">
      <!-- Upload Button -->
      <Button class="w-full" size="lg">
        <Icon name="lucide:upload" class="mr-2 h-4 w-4" />
        Upload File
      </Button>
      
      <!-- Categories -->
      <div class="space-y-1">
        <p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">
          Categories
        </p>
        <button
          v-for="cat in categories"
          :key="cat.id"
          @click="selectedCategory = cat.id"
          class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors"
          :class="selectedCategory === cat.id 
            ? 'bg-primary text-primary-foreground' 
            : 'hover:bg-muted'"
        >
          <Icon :name="cat.icon" class="h-4 w-4" />
          <span class="flex-1 text-left">{{ cat.name }}</span>
          <span class="text-xs opacity-70">{{ cat.count }}</span>
        </button>
      </div>
      
      <!-- Storage -->
      <div class="pt-4 border-t">
        <div class="flex items-center justify-between text-sm mb-2">
          <span class="text-muted-foreground">Storage</span>
          <span class="font-medium">{{ storageUsed }}%</span>
        </div>
        <div class="h-2 bg-muted rounded-full overflow-hidden">
          <div 
            class="h-full bg-primary rounded-full transition-all"
            :style="{ width: `${storageUsed}%` }"
          />
        </div>
        <p class="text-xs text-muted-foreground mt-2">
          {{ stats.totalSize }} of {{ stats.storageLimit }} used
        </p>
      </div>
    </div>
    
    <!-- Main Content -->
    <div class="flex-1 p-6 overflow-auto">
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold tracking-tight">
            Documents
            <span class="text-muted-foreground text-lg font-normal ml-2">
              ({{ stats.totalFiles + stats.totalFolders }})
            </span>
          </h1>
          <div class="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            <Icon name="lucide:home" class="h-4 w-4" />
            <span>/</span>
            <span>File Manager</span>
            <span>/</span>
            <span class="text-foreground">Documents</span>
          </div>
        </div>
        
        <!-- Mobile Upload -->
        <Button class="lg:hidden">
          <Icon name="lucide:upload" class="mr-2 h-4 w-4" />
          Upload
        </Button>
      </div>
      
      <!-- Filters Bar -->
      <Card class="mb-6">
        <CardContent class="p-4">
          <div class="flex flex-wrap items-center gap-4">
            <!-- Date Filter -->
            <Button variant="outline" class="gap-2">
              <Icon name="lucide:calendar" class="h-4 w-4" />
              <span>All Time</span>
              <Icon name="lucide:chevron-down" class="h-4 w-4" />
            </Button>
            
            <!-- Type Filter -->
            <Select v-model="filterType">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="PDF">PDF</SelectItem>
                <SelectItem value="DOC">Documents</SelectItem>
                <SelectItem value="XLS">Spreadsheets</SelectItem>
              </SelectContent>
            </Select>
            
            <div class="flex-1" />
            
            <!-- Search -->
            <div class="relative w-64">
              <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="Search files..."
                class="pl-9"
              />
            </div>
            
            <!-- View Toggle -->
            <div class="flex border rounded-lg">
              <Button 
                variant="ghost" 
                size="icon"
                :class="viewMode === 'grid' ? 'bg-muted' : ''"
                @click="viewMode = 'grid'"
              >
                <Icon name="lucide:layout-grid" class="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon"
                :class="viewMode === 'list' ? 'bg-muted' : ''"
                @click="viewMode = 'list'"
              >
                <Icon name="lucide:list" class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <!-- Folders Section -->
      <div class="mb-8">
        <h2 class="text-lg font-semibold mb-4">Folders</h2>
        <div class="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <Card 
            v-for="folder in folders" 
            :key="folder.id"
            class="cursor-pointer hover:shadow-lg transition-all hover:border-primary/50 group"
          >
            <CardContent class="p-4">
              <div class="flex items-start justify-between mb-3">
                <div class="p-2 rounded-lg bg-amber-100 dark:bg-amber-900">
                  <Icon name="lucide:folder" class="h-8 w-8 text-amber-500" />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger as-child>
                    <Button variant="ghost" size="icon" class="h-8 w-8 opacity-0 group-hover:opacity-100">
                      <Icon name="lucide:more-vertical" class="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Icon name="lucide:folder-open" class="mr-2 h-4 w-4" />
                      Open
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Icon name="lucide:pencil" class="mr-2 h-4 w-4" />
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Icon name="lucide:download" class="mr-2 h-4 w-4" />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem class="text-destructive">
                      <Icon name="lucide:trash-2" class="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <h3 class="font-medium text-sm truncate">{{ folder.name }}</h3>
              <div class="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                <span>{{ folder.size }}</span>
                <span>{{ formatDate(folder.date) }}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <!-- Files Section -->
      <div>
        <h2 class="text-lg font-semibold mb-4">Files</h2>
        
        <!-- Grid View -->
        <div v-if="viewMode === 'grid'" class="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <Card 
            v-for="file in filteredFiles" 
            :key="file.id"
            class="cursor-pointer hover:shadow-lg transition-all hover:border-primary/50 group relative"
            :class="file.selected ? 'ring-2 ring-primary' : ''"
          >
            <!-- Selection Checkbox -->
            <div class="absolute top-3 left-3 z-10">
              <Checkbox 
                :checked="file.selected"
                @click.stop="toggleFileSelection(file)"
                class="bg-background"
              />
            </div>
            
            <CardContent class="p-4">
              <div class="flex items-start justify-between mb-3">
                <div class="w-full flex justify-center pt-4">
                  <div 
                    :class="getFileTypeColor(file.type)"
                    class="w-16 h-16 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                  >
                    {{ file.type }}
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger as-child>
                    <Button variant="ghost" size="icon" class="h-8 w-8 opacity-0 group-hover:opacity-100 absolute top-2 right-2">
                      <Icon name="lucide:more-vertical" class="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Icon name="lucide:eye" class="mr-2 h-4 w-4" />
                      Preview
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Icon name="lucide:download" class="mr-2 h-4 w-4" />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Icon name="lucide:share" class="mr-2 h-4 w-4" />
                      Share
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem class="text-destructive">
                      <Icon name="lucide:trash-2" class="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <h3 class="font-medium text-sm truncate text-center mt-2">{{ file.name }}</h3>
              <div class="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                <span>{{ file.size }}</span>
                <span>{{ formatDate(file.date) }}</span>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <!-- List View -->
        <Card v-else>
          <CardContent class="p-0">
            <table class="w-full">
              <thead class="border-b bg-muted/50">
                <tr>
                  <th class="px-4 py-3 text-left w-8">
                    <Checkbox />
                  </th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Name</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Type</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Size</th>
                  <th class="px-4 py-3 text-left text-sm font-semibold">Date</th>
                  <th class="px-4 py-3 text-right text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="file in filteredFiles" 
                  :key="file.id"
                  class="border-b hover:bg-muted/50 transition-colors"
                >
                  <td class="px-4 py-3">
                    <Checkbox 
                      :checked="file.selected"
                      @click="toggleFileSelection(file)"
                    />
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-3">
                      <div 
                        :class="getFileTypeColor(file.type)"
                        class="w-8 h-8 rounded flex items-center justify-center text-white font-bold text-xs"
                      >
                        {{ file.type }}
                      </div>
                      <span class="font-medium text-sm">{{ file.name }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">{{ file.type }}</td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">{{ file.size }}</td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">{{ formatDate(file.date) }}</td>
                  <td class="px-4 py-3 text-right">
                    <div class="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" class="h-8 w-8">
                        <Icon name="lucide:download" class="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" class="h-8 w-8">
                        <Icon name="lucide:trash-2" class="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>