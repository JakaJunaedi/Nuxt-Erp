import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

// server/api/users/[id].get.ts
export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.USER_VIEW)(event)
  
  const id = getRouterParam(event, 'id')
  
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
      updatedAt: true,
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true
                }
              }
            }
          }
        }
      },
      employee: true
    }
  })
  
  if (!user) {
    throw createError({
      statusCode: 404,
      message: 'User not found'
    })
  }
  
  await createAuditLog(event, 'USER_VIEWED', 'User', user.id)
  
  return {
    success: true,
    data: user
  }
})