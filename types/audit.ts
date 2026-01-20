export interface AuditLog {
  id: string
  userId?: string | null
  action: string
  entity?: string | null
  entityId?: string | null
  method?: string | null
  path?: string | null
  statusCode?: number | null
  ip?: string | null
  userAgent?: string | null
  metadata?: any
  createdAt: Date
}

export interface AuditLogWithUser extends AuditLog {
  user?: {
    id: string
    name: string
    email: string
  } | null
}

export interface AuditStats {
  totalLogs: number
  actionStats: {
    action: string
    _count: number
  }[]
  entityStats: {
    entity: string | null
    _count: number
  }[]
  userStats: {
    userId: string | null
    _count: number
    user?: {
      id: string
      name: string
      email: string
    }
  }[]
}