export interface Permission {
  id: string
  name: string
  description?: string | null
}

export interface Role {
  id: string
  name: string
  description?: string | null
}

export interface RoleWithPermissions extends Role {
  permissions: {
    permissionId: string
    permission: Permission
  }[]
  _count?: {
    users: number
  }
}

export interface CreateRoleRequest {
  name: string
  description?: string
  permissionIds?: string[]
}

export interface UpdateRoleRequest {
  name?: string
  description?: string | null
  permissionIds?: string[]
}