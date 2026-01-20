import { z } from 'zod'
import { createAuditLog } from '~~/server/utils/audit'
import { prisma } from '~~/server/utils/db'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const createJabatanSchema = z.object({
  name: z.string().min(3),
  level: z.number().int().positive()
})

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.JABATAN_CREATE)(event)
  
  const body = await readBody(event)
  const validated = createJabatanSchema.parse(body)
  
  const existingJabatan = await prisma.jabatan.findUnique({
    where: { name: validated.name }
  })
  
  if (existingJabatan) {
    throw createError({
      statusCode: 400,
      message: 'Jabatan name already exists'
    })
  }
  
  const jabatan = await prisma.jabatan.create({
    data: validated
  })
  
  await createAuditLog(event, 'JABATAN_CREATED', 'Jabatan', jabatan.id, { name: jabatan.name })
  
  return {
    success: true,
    data: jabatan
  }
})