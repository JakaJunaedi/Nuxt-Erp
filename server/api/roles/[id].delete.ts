import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.ROLE_DELETE)(event)
  
  const id = getRouterParam(event, 'id')
  
  const userCount = await prisma.userRole.count({
    where: { roleId: id }
  })
  
  if (userCount > 0) {
    throw createError({
      statusCode: 400,
      message: `Cannot delete role with ${userCount} assigned user(s)`
    })
  }
  
  await prisma.role.delete({
    where: { id }
  })
  
  await createAuditLog(event, 'ROLE_DELETED', 'Role', id)
  
  return {
    success: true,
    message: 'Role deleted successfully'
  }
})