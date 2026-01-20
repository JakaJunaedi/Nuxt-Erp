import { z } from 'zod'
import { createAuditLog } from '~~/server/utils/audit'
import { prisma } from '~~/server/utils/db'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const updateJabatanSchema = z.object({
  name: z.string().min(3).optional(),
  level: z.number().int().positive().optional()
})

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.JABATAN_UPDATE)(event)
  
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  
  const validated = updateJabatanSchema.parse(body)
  
  if (validated.name) {
    const existingJabatan = await prisma.jabatan.findFirst({
      where: {
        name: validated.name,
        NOT: { id }
      }
    })
    
    if (existingJabatan) {
      throw createError({
        statusCode: 400,
        message: 'Jabatan name already exists'
      })
    }
  }
  
  const jabatan = await prisma.jabatan.update({
    where: { id },
    data: validated
  })
  
  await createAuditLog(event, 'JABATAN_UPDATED', 'Jabatan', jabatan.id, { updated: Object.keys(validated) })
  
  return {
    success: true,
    data: jabatan
  }
})