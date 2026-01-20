<script setup lang="ts">
const router = useRouter()

const pages = [
  {
    title: 'Home',
    description: 'Go to home page',
    link: '/',
    icon: 'lucide:home'
  },
  {
    title: 'Employee Management',
    description: 'Manage all employees',
    link: '/employee',
    icon: 'lucide:users'
  },
  {
    title: 'Add New Employee',
    description: 'Create a new employee record',
    link: '/employee/create',
    icon: 'lucide:user-plus'
  },
  {
    title: 'User Management',
    description: 'Manage system users',
    link: '/user',
    icon: 'lucide:shield'
  },
  {
    title: 'Settings',
    description: 'Configure system settings',
    link: '/settings',
    icon: 'lucide:settings'
  }
]
</script>

<template>
  <div class="w-full flex flex-col gap-6 p-6">
    <!-- Header -->
    <div class="space-y-2">
      <h1 class="text-3xl font-bold tracking-tight">Sample Page</h1>
      <p class="text-muted-foreground">Quick navigation to different pages</p>
    </div>

    <!-- Navigation Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <Card
        v-for="page in pages"
        :key="page.link"
        class="cursor-pointer hover:shadow-lg transition-shadow"
        @click="router.push(page.link)"
      >
        <CardHeader>
          <div class="flex items-start gap-4">
            <div class="p-3 rounded-lg bg-primary/10">
              <Icon :name="page.icon" class="h-6 w-6 text-primary" />
            </div>
            <div class="flex-1">
              <CardTitle class="text-lg">{{ page.title }}</CardTitle>
              <CardDescription class="mt-1">
                {{ page.description }}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>
    </div>

    <!-- Separator -->
    <Separator class="my-4" />

    <!-- Using NuxtLink -->
    <div class="space-y-4">
      <h2 class="text-2xl font-semibold">Using NuxtLink</h2>
      
      <div class="flex flex-wrap gap-3">
        <Button as-child variant="default">
          <NuxtLink to="/">
            <Icon name="lucide:home" class="mr-2 h-4 w-4" />
            Home
          </NuxtLink>
        </Button>

        <Button as-child variant="outline">
          <NuxtLink to="/employee/create">
            <Icon name="lucide:users" class="mr-2 h-4 w-4" />
            Employees
          </NuxtLink>
        </Button>

        <Button as-child variant="secondary">
          <NuxtLink to="/user">
            <Icon name="lucide:shield" class="mr-2 h-4 w-4" />
            Users
          </NuxtLink>
        </Button>

        <Button as-child variant="ghost">
          <NuxtLink to="/settings">
            <Icon name="lucide:settings" class="mr-2 h-4 w-4" />
            Settings
          </NuxtLink>
        </Button>
      </div>
    </div>

    <!-- Separator -->
    <Separator class="my-4" />

    <!-- Using router.push -->
    <div class="space-y-4">
      <h2 class="text-2xl font-semibold">Using router.push()</h2>
      
      <div class="flex flex-wrap gap-3">
        <Button @click="router.push('/')">
          <Icon name="lucide:home" class="mr-2 h-4 w-4" />
          Go to Home
        </Button>

        <Button variant="outline" @click="router.push('/employee')">
          <Icon name="lucide:users" class="mr-2 h-4 w-4" />
          Go to Employees
        </Button>

        <Button variant="secondary" @click="router.push('/employee/create')">
          <Icon name="lucide:user-plus" class="mr-2 h-4 w-4" />
          Create Employee
        </Button>

        <Button variant="destructive" @click="router.back()">
          <Icon name="lucide:arrow-left" class="mr-2 h-4 w-4" />
          Go Back
        </Button>
      </div>
    </div>

    <!-- Info Card -->
    <Card class="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
      <CardHeader>
        <CardTitle class="text-blue-900 dark:text-blue-100 flex items-center gap-2">
          <Icon name="lucide:info" class="h-5 w-5" />
          Navigation Methods
        </CardTitle>
      </CardHeader>
      <CardContent class="text-blue-800 dark:text-blue-200 space-y-2">
        <p><strong>NuxtLink:</strong> Best for declarative navigation, supports prefetching</p>
        <p><strong>router.push():</strong> Best for programmatic navigation after actions</p>
        <p><strong>router.back():</strong> Go back to previous page in history</p>
      </CardContent>
    </Card>
  </div>
</template>