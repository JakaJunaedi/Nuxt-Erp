import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.JABATAN_DELETE)(event)
  
  const id = getRouterParam(event, 'id')
  
  const employeeCount = await prisma.employee.count({
    where: { jabatanId: id }
  })
  
  if (employeeCount > 0) {
    throw createError({
      statusCode: 400,
      message: `Cannot delete jabatan with ${employeeCount} active employee(s)`
    })
  }
  
  await prisma.jabatan.delete({
    where: { id }
  })
  
  await createAuditLog(event, 'JABATAN_DELETED', 'Jabatan', id)
  
  return {
    success: true,
    message: 'Jabatan deleted successfully'
  }
})