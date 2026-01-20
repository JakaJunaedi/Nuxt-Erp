export default defineNuxtRouteMiddleware(async (to, from) => {
  // Skip middleware on server-side initial render
  if (import.meta.server) return

  const { user, fetchUser } = useAuth()

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/register']
  const isPublicRoute = publicRoutes.includes(to.path)

  // Try to fetch user if not already loaded
  if (!user.value) {
    try {
      await fetchUser()
    } catch (error) {
      // User not authenticated
      if (!isPublicRoute) {
        console.log('User not authenticated, redirecting to login')
        return navigateTo('/login')
      }
      // Allow access to public routes for unauthenticated users
      return
    }
  }

  // Redirect to dashboard if already logged in and trying to access login/register
  if (user.value && isPublicRoute) {
    console.log('User already logged in, redirecting to dashboard')
    return navigateTo('/')
  }
})