import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

// server/api/permissions/index.get.ts
export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.ROLE_VIEW)(event)
  
  const permissions = await prisma.permission.findMany({
    include: {
      _count: {
        select: { roles: true }
      }
    },
    orderBy: { name: 'asc' }
  })
  
  return {
    success: true,
    data: permissions
  }
})