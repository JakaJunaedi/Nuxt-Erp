import type { AuthUser, LoginRequest, RegisterRequest, LoginResponse, AuthResponse } from '../../types/auth'

export const useAuth = () => {
  const user = useState<AuthUser | null>('auth-user', () => null)
  const loading = useState('auth-loading', () => false)

  const login = async (credentials: LoginRequest) => {
    loading.value = true
    try {
      const response = await $fetch<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: credentials
      })

      // Parse nested roles/permissions structure from API response
      const userData = response.data.user
      const roles: string[] = []
      const permissions: string[] = []

      if (userData.roles && Array.isArray(userData.roles)) {
        for (const userRole of userData.roles) {
          if (userRole.role?.name) {
            roles.push(userRole.role.name)
          }
          if (userRole.role?.permissions && Array.isArray(userRole.role.permissions)) {
            for (const rolePermission of userRole.role.permissions) {
              if (rolePermission.permission?.name && !permissions.includes(rolePermission.permission.name)) {
                permissions.push(rolePermission.permission.name)
              }
            }
          }
        }
      }

      user.value = {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        roles,
        permissions
      }

      return response
    } finally {
      loading.value = false
    }
  }

  const register = async (data: RegisterRequest) => {
    loading.value = true
    try {
      const response = await $fetch<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: data
      })
      return response
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    loading.value = true
    try {
      await $fetch('/api/auth/logout', {
        method: 'POST'
      })
      user.value = null
      navigateTo('/login')
    } finally {
      loading.value = false
    }
  }

  const fetchUser = async () => {
    loading.value = true
    try {
      const response = await $fetch<AuthResponse>('/api/auth/me')

      // Parse nested roles/permissions structure from API response
      const userData = response.data
      const roles: string[] = []
      const permissions: string[] = []

      if (userData.roles && Array.isArray(userData.roles)) {
        for (const userRole of userData.roles) {
          if (userRole.role?.name) {
            roles.push(userRole.role.name)
          }
          if (userRole.role?.permissions && Array.isArray(userRole.role.permissions)) {
            for (const rolePermission of userRole.role.permissions) {
              if (rolePermission.permission?.name && !permissions.includes(rolePermission.permission.name)) {
                permissions.push(rolePermission.permission.name)
              }
            }
          }
        }
      }

      user.value = {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        roles,
        permissions
      }

      return user.value
    } catch (error) {
      user.value = null
      throw error
    } finally {
      loading.value = false
    }
  }

  const hasPermission = (permission: string | string[]) => {
    if (!user.value) return false
    const permissions = Array.isArray(permission) ? permission : [permission]
    return permissions.some(p => user.value?.permissions.includes(p))
  }

  const hasRole = (role: string | string[]) => {
    if (!user.value) return false
    const roles = Array.isArray(role) ? role : [role]
    return roles.some(r => user.value?.roles.includes(r))
  }

  return {
    user: readonly(user),
    loading: readonly(loading),
    login,
    register,
    logout,
    fetchUser,
    hasPermission,
    hasRole
  }
}