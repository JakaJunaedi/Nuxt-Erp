import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.JABATAN_VIEW)(event)
  
  const id = getRouterParam(event, 'id')
  
  const jabatan = await prisma.jabatan.findUnique({
    where: { id },
    include: {
      employees: {
        select: {
          id: true,
          employeeCode: true,
          name: true,
          status: true
        }
      }
    }
  })
  
  if (!jabatan) {
    throw createError({
      statusCode: 404,
      message: 'Jabatan not found'
    })
  }
  
  await createAuditLog(event, 'JABATAN_VIEWED', 'Jabatan', jabatan.id)
  
  return {
    success: true,
    data: jabatan
  }
})