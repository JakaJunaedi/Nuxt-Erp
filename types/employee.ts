import type { Jabatan } from './jabatan'

export enum EmployeeStatus {
  ACTIVE = 'ACTIVE',
  PROBATION = 'PROBATION',
  RESIGNED = 'RESIGNED',
  TERMINATED = 'TERMINATED'
}

export interface Employee {
  id: string
  employeeCode: string
  name: string
  email?: string | null
  phone?: string | null
  status: EmployeeStatus
  joinDate: Date
  resignDate?: Date | null
  jabatanId: string
  userId?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface EmployeeWithRelations extends Employee {
  jabatan: Jabatan
  user?: {
    id: string
    email: string
    name: string
  } | null
}

export interface CreateEmployeeRequest {
  employeeCode: string
  name: string
  email?: string
  phone?: string
  status?: EmployeeStatus
  joinDate: string
  resignDate?: string
  jabatanId: string
  userId?: string
}

export interface UpdateEmployeeRequest {
  name?: string
  email?: string
  phone?: string
  status?: EmployeeStatus
  joinDate?: string
  resignDate?: string | null
  jabatanId?: string
  userId?: string | null
}