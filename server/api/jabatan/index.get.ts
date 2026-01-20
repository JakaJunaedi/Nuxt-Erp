// server/api/jabatan/index.get.ts
import { PrismaClient } from '@prisma/client'
import { createAuditLog } from '~~/server/utils/audit'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.JABATAN_VIEW)(event)
  
  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 10
  const search = query.search as string
  
  const where = search ? {
    name: { contains: search, mode: 'insensitive' as const }
  } : {}
  
  const [jabatan, total] = await Promise.all([
    prisma.jabatan.findMany({
      where,
      include: {
        _count: {
          select: { employees: true }
        }
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { level: 'asc' }
    }),
    prisma.jabatan.count({ where })
  ])
  
  await createAuditLog(event, 'JABATAN_LIST_VIEWED', 'Jabatan')
  
  return {
    success: true,
    data: jabatan,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  }
})
