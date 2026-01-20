import type { RoleWithPermissions, CreateRoleRequest, UpdateRoleRequest } from '~~/types/role'
import { useApi } from './useApi'

export const useRoles = () => {
  const api = useApi()

  const getRoles = () => {
    return api.get<RoleWithPermissions[]>('/api/roles')
  }

  const getRole = (id: string) => {
    return api.get<RoleWithPermissions>(`/api/roles/${id}`)
  }

  const createRole = (data: CreateRoleRequest) => {
    return api.post<RoleWithPermissions>('/api/roles', data)
  }

  const updateRole = (id: string, data: UpdateRoleRequest) => {
    return api.put<RoleWithPermissions>(`/api/roles/${id}`, data)
  }

  const deleteRole = (id: string) => {
    return api.delete(`/api/roles/${id}`)
  }

  const getPermissions = () => {
    return api.get('/api/permissions')
  }

  return {
    getRoles,
    getRole,
    createRole,
    updateRole,
    deleteRole,
    getPermissions
  }
}