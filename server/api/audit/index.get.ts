// server/api/audit/index.get.ts
import { PrismaClient } from '@prisma/client'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.AUDIT_VIEW)(event)
  
  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 20
  const action = query.action as string
  const entity = query.entity as string
  const userId = query.userId as string
  const startDate = query.startDate as string
  const endDate = query.endDate as string
  
  const where: any = {}
  
  if (action) where.action = { contains: action, mode: 'insensitive' }
  if (entity) where.entity = entity
  if (userId) where.userId = userId
  
  if (startDate || endDate) {
    where.createdAt = {}
    if (startDate) where.createdAt.gte = new Date(startDate)
    if (endDate) where.createdAt.lte = new Date(endDate)
  }
  
  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.auditLog.count({ where })
  ])
  
  return {
    success: true,
    data: logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  }
})