import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.EMPLOYEE_DELETE)(event)
  
  const id = getRouterParam(event, 'id')
  
  await prisma.employee.delete({
    where: { id }
  })
  
  await createAuditLog(event, 'EMPLOYEE_DELETED', 'Employee', id)
  
  return {
    success: true,
    message: 'Employee deleted successfully'
  }
})