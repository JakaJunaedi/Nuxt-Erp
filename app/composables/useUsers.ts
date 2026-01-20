import type { UserWithRelations, UpdateUserRequest } from '~~/types/user'
import { useApi } from './useApi'
import type { PaginatedResponse } from '~~/types/api'

export const useUsers = () => {
  const api = useApi()

  const getUsers = (params?: {
    page?: number
    limit?: number
    search?: string
  }) => {
    return api.get<PaginatedResponse<UserWithRelations>>('/api/users', params)
  }

  const getUser = (id: string) => {
    return api.get<UserWithRelations>(`/api/users/${id}`)
  }

  const updateUser = (id: string, data: UpdateUserRequest) => {
    return api.put<UserWithRelations>(`/api/users/${id}`, data)
  }

  const deleteUser = (id: string) => {
    return api.delete(`/api/users/${id}`)
  }

  return {
    getUsers,
    getUser,
    updateUser,
    deleteUser
  }
}