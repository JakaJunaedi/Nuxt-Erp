<script setup lang="ts">
const { get } = useApi()

// State
const auditLogs = ref<any[]>([])
const stats = ref<any>(null)
const loading = ref(false)
const statsLoading = ref(false)
const searchQuery = ref('')
const actionFilter = ref('all')
const entityFilter = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(20)
const pagination = ref({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1
})

// Fetch data
const fetchAuditLogs = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      limit: itemsPerPage.value
    }
    if (searchQuery.value) params.search = searchQuery.value
    if (actionFilter.value !== 'all') params.action = actionFilter.value
    if (entityFilter.value !== 'all') params.entity = entityFilter.value
    
    const response = await get<any>('/api/audit', params)
    auditLogs.value = response.data
    if (response.pagination) {
      pagination.value = response.pagination
    }
  } catch (error) {
    console.error('Failed to fetch audit logs:', error)
  } finally {
    loading.value = false
  }
}

const fetchStats = async () => {
  statsLoading.value = true
  try {
    const response = await get<any>('/api/audit/stats', { days: 7 })
    stats.value = response.data
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  } finally {
    statsLoading.value = false
  }
}

// Helpers
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getActionColor = (action: string) => {
  if (action.includes('CREATED')) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
  if (action.includes('UPDATED')) return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
  if (action.includes('DELETED')) return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
  if (action.includes('LOGIN')) return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
  if (action.includes('LOGOUT')) return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
  return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
}

const getMethodColor = (method: string) => {
  const colors: Record<string, string> = {
    GET: 'text-green-500',
    POST: 'text-blue-500',
    PUT: 'text-orange-500',
    PATCH: 'text-yellow-500',
    DELETE: 'text-red-500'
  }
  return colors[method] || 'text-gray-500'
}

const changePage = (page: number) => {
  currentPage.value = page
  fetchAuditLogs()
}

const resetFilters = () => {
  searchQuery.value = ''
  actionFilter.value = 'all'
  entityFilter.value = 'all'
  currentPage.value = 1
  fetchAuditLogs()
}

// Watch
watch([searchQuery, actionFilter, entityFilter], () => {
  currentPage.value = 1
  fetchAuditLogs()
}, { debounce: 300 })

// Init
onMounted(() => {
  fetchAuditLogs()
  fetchStats()
})
</script>

<template>
  <div class="w-full space-y-6 p-6">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold tracking-tight">Audit Log</h1>
      <p class="text-muted-foreground mt-1">Track all system activities and user actions</p>
    </div>

    <!-- Stats Cards -->
    <div class="grid gap-4 md:grid-cols-4">
      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Total Logs</p>
              <h3 class="text-2xl font-bold mt-1">
                {{ stats?.totalLogs?.toLocaleString() || 0 }}
              </h3>
            </div>
            <div class="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Icon name="lucide:file-text" class="h-6 w-6 text-blue-600 dark:text-blue-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Top Action</p>
              <h3 class="text-lg font-bold mt-1 truncate">
                {{ stats?.actionStats?.[0]?.action?.replace(/_/g, ' ') || '-' }}
              </h3>
              <p class="text-xs text-muted-foreground">
                {{ stats?.actionStats?.[0]?._count || 0 }} times
              </p>
            </div>
            <div class="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Icon name="lucide:activity" class="h-6 w-6 text-purple-600 dark:text-purple-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Top Entity</p>
              <h3 class="text-lg font-bold mt-1">
                {{ stats?.entityStats?.[0]?.entity || '-' }}
              </h3>
              <p class="text-xs text-muted-foreground">
                {{ stats?.entityStats?.[0]?._count || 0 }} actions
              </p>
            </div>
            <div class="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Icon name="lucide:database" class="h-6 w-6 text-green-600 dark:text-green-300" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-muted-foreground">Active Users</p>
              <h3 class="text-2xl font-bold mt-1">
                {{ stats?.userStats?.length || 0 }}
              </h3>
              <p class="text-xs text-muted-foreground">Last 7 days</p>
            </div>
            <div class="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
              <Icon name="lucide:users" class="h-6 w-6 text-orange-600 dark:text-orange-300" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Filters -->
    <Card>
      <CardContent class="p-6">
        <div class="flex flex-wrap gap-4">
          <div class="flex-1 min-w-[200px]">
            <div class="relative">
              <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="Search logs..."
                class="pl-9"
              />
            </div>
          </div>

          <Select v-model="actionFilter">
            <SelectTrigger class="w-[180px]">
              <SelectValue placeholder="All Actions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem v-for="action in stats?.actionStats" :key="action.action" :value="action.action">
                {{ action.action.replace(/_/g, ' ') }}
              </SelectItem>
            </SelectContent>
          </Select>

          <Select v-model="entityFilter">
            <SelectTrigger class="w-[150px]">
              <SelectValue placeholder="All Entities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Entities</SelectItem>
              <SelectItem v-for="entity in stats?.entityStats" :key="entity.entity" :value="entity.entity">
                {{ entity.entity }}
              </SelectItem>
            </SelectContent>
          </Select>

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
                <th class="px-4 py-3 text-left text-sm font-semibold">Timestamp</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">User</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Action</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Entity</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Method</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Path</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">Status</th>
                <th class="px-4 py-3 text-left text-sm font-semibold">IP</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="auditLogs.length === 0">
                <td colspan="8" class="px-4 py-12 text-center text-muted-foreground">
                  <Icon name="lucide:file-search" class="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No audit logs found</p>
                </td>
              </tr>
              <tr 
                v-for="log in auditLogs" 
                :key="log.id"
                class="border-b hover:bg-muted/50 transition-colors"
              >
                <td class="px-4 py-3 text-sm">
                  <div class="flex items-center gap-2">
                    <Icon name="lucide:clock" class="h-4 w-4 text-muted-foreground" />
                    {{ formatDate(log.createdAt) }}
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div v-if="log.user" class="flex items-center gap-2">
                    <div class="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <span class="text-xs font-medium text-primary">
                        {{ log.user.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) }}
                      </span>
                    </div>
                    <div>
                      <p class="text-sm font-medium">{{ log.user.name }}</p>
                      <p class="text-xs text-muted-foreground">{{ log.user.email }}</p>
                    </div>
                  </div>
                  <span v-else class="text-muted-foreground text-sm">System</span>
                </td>
                <td class="px-4 py-3">
                  <span 
                    :class="getActionColor(log.action)"
                    class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                  >
                    {{ log.action.replace(/_/g, ' ') }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm">
                  <span v-if="log.entity" class="font-medium">{{ log.entity }}</span>
                  <span v-else class="text-muted-foreground">-</span>
                </td>
                <td class="px-4 py-3">
                  <span :class="getMethodColor(log.method)" class="font-mono text-xs font-semibold">
                    {{ log.method }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm">
                  <code class="text-xs bg-muted px-1.5 py-0.5 rounded">{{ log.path }}</code>
                </td>
                <td class="px-4 py-3">
                  <span 
                    class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                    :class="log.statusCode < 400 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'"
                  >
                    {{ log.statusCode }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm text-muted-foreground font-mono">
                  {{ log.ip }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="!loading && auditLogs.length > 0" class="flex items-center justify-between px-4 py-4 border-t">
          <div class="text-sm text-muted-foreground">
            Showing {{ ((pagination.page - 1) * pagination.limit) + 1 }} to 
            {{ Math.min(pagination.page * pagination.limit, pagination.total) }} of 
            {{ pagination.total.toLocaleString() }} logs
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

            <span class="text-sm">
              Page {{ pagination.page }} of {{ pagination.totalPages }}
            </span>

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