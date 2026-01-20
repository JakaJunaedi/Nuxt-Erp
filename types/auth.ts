// Flattened user type used internally after parsing
export interface AuthUser {
  id: string
  email: string
  name: string
  roles: string[]
  permissions: string[]
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  name: string
  password: string
  roleIds?: string[]
}

// Raw API response types (nested structure from server)
export interface RawPermission {
  id: string
  name: string
  description: string
}

export interface RawRolePermission {
  roleId: string
  permissionId: string
  permission: RawPermission
}

export interface RawRole {
  id: string
  name: string
  description: string
  permissions: RawRolePermission[]
}

export interface RawUserRole {
  userId: string
  roleId: string
  role: RawRole
}

export interface RawAuthUser {
  id: string
  email: string
  name: string
  createdAt: string
  updatedAt: string
  roles: RawUserRole[]
}

export interface LoginResponse {
  success: boolean
  data: {
    user: RawAuthUser
    token: string
  }
}

export interface AuthResponse {
  success: boolean
  data: RawAuthUser
}