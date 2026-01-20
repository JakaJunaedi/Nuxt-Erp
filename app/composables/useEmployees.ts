// composables/useEmployees.ts
import type { EmployeeWithRelations, CreateEmployeeRequest, UpdateEmployeeRequest } from '~~/types/employee'
import type { PaginatedResponse, ApiResponse } from '~~/types/api'
import { useApi } from './useApi'

export const useEmployees = () => {
  const api = useApi()

  const getEmployees = (params?: {
    page?: number
    limit?: number
    search?: string
    status?: string
    jabatanId?: string
  }) => {
    return api.get<PaginatedResponse<EmployeeWithRelations>>('/api/employees', params)
  }

  const getEmployee = (id: string) => {
    return api.get<EmployeeWithRelations>(`/api/employees/${id}`)
  }

  const createEmployee = (data: CreateEmployeeRequest) => {
    return api.post<EmployeeWithRelations>('/api/employees', data)
  }

  const updateEmployee = (id: string, data: UpdateEmployeeRequest) => {
    return api.put<EmployeeWithRelations>(`/api/employees/${id}`, data)
  }

  const deleteEmployee = (id: string) => {
    return api.delete(`/api/employees/${id}`)
  }

  return {
    getEmployees,
    getEmployee,
    createEmployee,
    updateEmployee,
    deleteEmployee
  }
}