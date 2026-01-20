// server/api/employees/index.post.ts
import { z } from 'zod'
import { createAuditLog } from '~~/server/utils/audit'
import { prisma } from '~~/server/utils/db'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const createEmployeeSchema = z.object({
  employeeCode: z.string().min(3),
  name: z.string().min(3),
  email: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().email().optional()
  ),
  phone: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().optional()
  ),
  status: z.enum(['ACTIVE', 'PROBATION', 'RESIGNED', 'TERMINATED']).default('ACTIVE'),
  joinDate: z.string().transform(str => new Date(str)),
  resignDate: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().transform(str => new Date(str)).optional()
  ),
  jabatanId: z.string().uuid(),
  userId: z.preprocess(
    (val) => (val === '' || val === null || val === undefined) ? undefined : val,
    z.string().uuid().optional()
  )
})

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.EMPLOYEE_CREATE)(event)

  const body = await readBody(event)
  const validated = createEmployeeSchema.parse(body)

  const existingEmployee = await prisma.employee.findUnique({
    where: { employeeCode: validated.employeeCode }
  })

  if (existingEmployee) {
    throw createError({
      statusCode: 400,
      message: 'Employee code already exists'
    })
  }

  const employee = await prisma.employee.create({
    data: validated,
    include: {
      jabatan: true,
      user: true
    }
  })

  await createAuditLog(event, 'EMPLOYEE_CREATED', 'Employee', employee.id, { employeeCode: employee.employeeCode })

  return {
    success: true,
    data: employee
  }
})
