import { PERMISSIONS } from "../../server/utils/permissions"

export default defineNuxtRouteMiddleware((to, from) => {
  const { hasPermission } = useAuth()
  
  // Define route permissions
  const routePermissions: Record<string, string | string[]> = {
    '/users': PERMISSIONS.USER_VIEW,
    '/employees': PERMISSIONS.EMPLOYEE_VIEW,
    '/jabatan': PERMISSIONS.JABATAN_VIEW,
    '/roles': PERMISSIONS.ROLE_VIEW,
    '/audit': PERMISSIONS.AUDIT_VIEW,
  }
  
  // Check if route requires permission
  const requiredPermission = routePermissions[to.path]
  
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return abortNavigation({
      statusCode: 403,
      message: 'You do not have permission to access this page'
    })
  }
})