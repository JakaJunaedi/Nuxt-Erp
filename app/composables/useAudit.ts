import type { AuditLogWithUser, AuditStats } from '~~/types/audit'
import { useApi } from './useApi'
import type { PaginatedResponse } from '~~/types/api'

export const useAudit = () => {
  const api = useApi()

  const getAuditLogs = (params?: {
    page?: number
    limit?: number
    action?: string
    entity?: string
    userId?: string
    startDate?: string
    endDate?: string
  }) => {
    return api.get<PaginatedResponse<AuditLogWithUser>>('/api/audit', params)
  }

  const getAuditLog = (id: string) => {
    return api.get<AuditLogWithUser>(`/api/audit/${id}`)
  }

  const getAuditStats = (days: number = 7) => {
    return api.get<AuditStats>('/api/audit/stats', { days })
  }

  return {
    getAuditLogs,
    getAuditLog,
    getAuditStats
  }
}