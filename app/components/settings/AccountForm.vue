<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { toast } from 'vue-sonner'
import * as z from 'zod'

// Form schema for password update
const passwordFormSchema = toTypedSchema(z.object({
  currentPassword: z
    .string({ required_error: 'Current password is required.' })
    .min(1, { message: 'Current password is required.' }),
  newPassword: z
    .string({ required_error: 'New password is required.' })
    .min(8, { message: 'New password must be at least 8 characters.' }),
  confirmPassword: z
    .string({ required_error: 'Please confirm your new password.' })
    .min(1, { message: 'Please confirm your new password.' }),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match.',
  path: ['confirmPassword'],
}))

// Initialize form
const { handleSubmit, resetForm, isSubmitting } = useForm({
  validationSchema: passwordFormSchema,
  initialValues: {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  },
})

// Handle form submission
const onSubmit = handleSubmit(async (values) => {
  try {
    const response = await $fetch('/api/auth/me', {
      method: 'PUT',
      body: {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      },
    })
    
    if (response.success) {
      toast.success('Password updated successfully!', {
        description: 'Your password has been changed.',
      })
      
      // Reset form after successful update
      resetForm()
    }
  } catch (error: any) {
    toast.error('Failed to update password', {
      description: error.data?.message || 'An error occurred while updating your password.',
    })
  }
})
</script>

<template>
  <div>
    <h3 class="text-lg font-medium">
      Account Security
    </h3>
    <p class="text-sm text-muted-foreground">
      Update your password to keep your account secure.
    </p>
  </div>
  <Separator />
  <form class="space-y-8" @submit="onSubmit">
    <FormField v-slot="{ componentField }" name="currentPassword">
      <FormItem>
        <FormLabel>Current Password</FormLabel>
        <FormControl>
          <Input type="password" placeholder="Enter your current password" v-bind="componentField" />
        </FormControl>
        <FormDescription>
          Enter your current password to verify your identity.
        </FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="newPassword">
      <FormItem>
        <FormLabel>New Password</FormLabel>
        <FormControl>
          <Input type="password" placeholder="Enter your new password" v-bind="componentField" />
        </FormControl>
        <FormDescription>
          Password must be at least 8 characters long.
        </FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="confirmPassword">
      <FormItem>
        <FormLabel>Confirm New Password</FormLabel>
        <FormControl>
          <Input type="password" placeholder="Confirm your new password" v-bind="componentField" />
        </FormControl>
        <FormDescription>
          Re-enter your new password to confirm.
        </FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <div class="flex justify-start gap-2">
      <Button type="submit" :disabled="isSubmitting">
        <Icon v-if="isSubmitting" name="i-lucide-loader-2" class="mr-2 h-4 w-4 animate-spin" />
        {{ isSubmitting ? 'Updating...' : 'Update password' }}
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
