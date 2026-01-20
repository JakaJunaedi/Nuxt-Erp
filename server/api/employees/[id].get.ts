import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.EMPLOYEE_VIEW)(event)
  
  const id = getRouterParam(event, 'id')
  
  const employee = await prisma.employee.findUnique({
    where: { id },
    include: {
      jabatan: true,
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          roles: {
            include: {
              role: true
            }
          }
        }
      }
    }
  })
  
  if (!employee) {
    throw createError({
      statusCode: 404,
      message: 'Employee not found'
    })
  }
  
  await createAuditLog(event, 'EMPLOYEE_VIEWED', 'Employee', employee.id)
  
  return {
    success: true,
    data: employee
  }
})