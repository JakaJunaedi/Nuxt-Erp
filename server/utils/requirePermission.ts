// server/utils/requirePermission.ts
import type { AuthUser } from '~~/types/auth'

export function requirePermission(permission: string | string[]) {
  return defineEventHandler((event) => {
    const user = event.context.user as AuthUser | undefined
    
    if (!user) {
      throw createError({
        statusCode: 401,
        message: 'Unauthorized'
      })
    }
    
    const requiredPermissions = Array.isArray(permission) ? permission : [permission]
    const hasPermission = requiredPermissions.some(p => user.permissions.includes(p))
    
    if (!hasPermission) {
      throw createError({
        statusCode: 403,
        message: 'Forbidden - Insufficient permissions'
      })
    }
  })
}