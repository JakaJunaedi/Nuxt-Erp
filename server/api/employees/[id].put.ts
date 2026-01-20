import { z } from 'zod'
import { createAuditLog } from '~~/server/utils/audit'
import { prisma } from '~~/server/utils/db'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const updateEmployeeSchema = z.object({
  name: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().min(3).optional()
  ),
  email: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().email().optional()
  ),
  phone: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().optional()
  ),
  status: z.enum(['ACTIVE', 'PROBATION', 'RESIGNED', 'TERMINATED']).optional(),
  joinDate: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().transform(str => new Date(str)).optional()
  ),
  resignDate: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().transform(str => new Date(str)).optional().nullable()
  ),
  jabatanId: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().uuid().optional()
  ),
  userId: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().uuid().optional().nullable()
  )
})

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.EMPLOYEE_UPDATE)(event)

  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  const validated = updateEmployeeSchema.parse(body)

  const employee = await prisma.employee.update({
    where: { id },
    data: validated,
    include: {
      jabatan: true,
      user: true
    }
  })

  await createAuditLog(event, 'EMPLOYEE_UPDATED', 'Employee', employee.id, { updated: Object.keys(validated) })

  return {
    success: true,
    data: employee
  }
})