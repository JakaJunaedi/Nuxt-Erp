// server/api/roles/index.get.ts
import { PrismaClient } from '@prisma/client'
import { createAuditLog } from '~~/server/utils/audit'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.ROLE_VIEW)(event)
  
  const roles = await prisma.role.findMany({
    include: {
      permissions: {
        include: {
          permission: true
        }
      },
      _count: {
        select: { users: true }
      }
    },
    orderBy: { name: 'asc' }
  })
  
  await createAuditLog(event, 'ROLE_LIST_VIEWED', 'Role')
  
  return {
    success: true,
    data: roles
  }
})