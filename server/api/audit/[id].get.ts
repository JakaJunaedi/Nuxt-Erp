import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.AUDIT_VIEW)(event)
  
  const id = getRouterParam(event, 'id')
  
  const log = await prisma.auditLog.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  })
  
  if (!log) {
    throw createError({
      statusCode: 404,
      message: 'Audit log not found'
    })
  }
  
  return {
    success: true,
    data: log
  }
})