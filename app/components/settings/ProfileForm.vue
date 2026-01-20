<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { toast } from 'vue-sonner'
import * as z from 'zod'

// Get authenticated user
const { user } = useAuth()

// Form schema for profile update
const profileFormSchema = toTypedSchema(z.object({
  name: z
    .string()
    .min(3, { message: 'Name must be at least 3 characters.' })
    .max(100, { message: 'Name must not be longer than 100 characters.' }),
  email: z
    .string({ required_error: 'Email is required.' })
    .email({ message: 'Please enter a valid email address.' }),
}))

// Initialize form with user data
const { handleSubmit, resetForm, setValues, isSubmitting } = useForm({
  validationSchema: profileFormSchema,
  initialValues: {
    name: user.value?.name || '',
    email: user.value?.email || '',
  },
})

// Watch for user changes and update form
watch(user, (newUser) => {
  if (newUser) {
    setValues({
      name: newUser.name || '',
      email: newUser.email || '',
    })
  }
}, { immediate: true })

// Handle form submission
const onSubmit = handleSubmit(async (values) => {
  try {
    const response = await $fetch('/api/auth/me', {
      method: 'PUT',
      body: {
        name: values.name,
        email: values.email,
      },
    })
    
    if (response.success) {
      toast.success('Profile updated successfully!', {
        description: 'Your profile information has been saved.',
      })
      
      // Refresh user data
      const { fetchUser } = useAuth()
      await fetchUser()
    }
  } catch (error: any) {
    toast.error('Failed to update profile', {
      description: error.data?.message || 'An error occurred while updating your profile.',
    })
  }
})
</script>

<template>
  <div>
    <h3 class="text-lg font-medium">
      Profile
    </h3>
    <p class="text-sm text-muted-foreground">
      Manage your profile information. This is how others will see you on the site.
    </p>
  </div>
  <Separator />
  <form class="space-y-8" @submit="onSubmit">
    <FormField v-slot="{ componentField }" name="name">
      <FormItem>
        <FormLabel>Name</FormLabel>
        <FormControl>
          <Input type="text" placeholder="Enter your name" v-bind="componentField" />
        </FormControl>
        <FormDescription>
          This is your display name. It will be visible to other users.
        </FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="email">
      <FormItem>
        <FormLabel>Email</FormLabel>
        <FormControl>
          <Input type="email" placeholder="Enter your email" v-bind="componentField" />
        </FormControl>
        <FormDescription>
          Your email address is used for login and notifications.
        </FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <div class="flex justify-start gap-2">
      <Button type="submit" :disabled="isSubmitting">
        <Icon v-if="isSubmitting" name="i-lucide-loader-2" class="mr-2 h-4 w-4 animate-spin" />
        {{ isSubmitting ? 'Saving...' : 'Update profile' }}
      </Button>

      <Button
        type="button"
        variant="outline"
        @click="resetForm"
      >
        Reset form
      </Button>
    </div>
  </form>
</template>
