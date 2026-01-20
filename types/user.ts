import type { EmployeeStatus } from './employee'
import type { Role } from './role'

export interface User {
  id: string
  email: string
  name: string
  createdAt: Date
  updatedAt: Date
}

export interface UserWithRelations extends User {
  roles: {
    roleId: string
    role: Role
  }[]
  employee?: {
    id: string
    employeeCode: string
    status: EmployeeStatus
  } | null
}

export interface UpdateUserRequest {
  name?: string
  email?: string
  password?: string
  roleIds?: string[]
}