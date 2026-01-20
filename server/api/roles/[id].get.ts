import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.ROLE_VIEW)(event)
  
  const id = getRouterParam(event, 'id')
  
  const role = await prisma.role.findUnique({
    where: { id },
    include: {
      permissions: {
        include: {
          permission: true
        }
      },
      users: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      }
    }
  })
  
  if (!role) {
    throw createError({
      statusCode: 404,
      message: 'Role not found'
    })
  }
  
  await createAuditLog(event, 'ROLE_VIEWED', 'Role', role.id)
  
  return {
    success: true,
    data: role
  }
})