import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.USER_DELETE)(event)
  
  const id = getRouterParam(event, 'id')
  const currentUser = event.context.user
  
  if (currentUser.id === id) {
    throw createError({
      statusCode: 400,
      message: 'Cannot delete your own account'
    })
  }
  
  await prisma.user.delete({
    where: { id }
  })
  
  await createAuditLog(event, 'USER_DELETED', 'User', id)
  
  return {
    success: true,
    message: 'User deleted successfully'
  }
})