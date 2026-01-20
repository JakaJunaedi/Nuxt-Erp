// server/api/users/index.get.ts
import { PrismaClient } from '@prisma/client'
import { createAuditLog } from '~~/server/utils/audit'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.USER_VIEW)(event)
  
  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 10
  const search = query.search as string
  
  const where = search ? {
    OR: [
      { name: { contains: search, mode: 'insensitive' as const } },
      { email: { contains: search, mode: 'insensitive' as const } }
    ]
  } : {}
  
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        roles: {
          include: {
            role: true
          }
        },
        employee: {
          select: {
            id: true,
            employeeCode: true,
            status: true
          }
        }
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.user.count({ where })
  ])
  
  await createAuditLog(event, 'USER_LIST_VIEWED', 'User')
  
  return {
    success: true,
    data: users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  }
})