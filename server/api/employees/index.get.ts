// server/api/employees/index.get.ts
import { PrismaClient, EmployeeStatus } from '@prisma/client'
import { createAuditLog } from '~~/server/utils/audit'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.EMPLOYEE_VIEW)(event)
  
  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 10
  const search = query.search as string
  const status = query.status as EmployeeStatus | undefined
  const jabatanId = query.jabatanId as string | undefined
  
  const where: any = {}
  
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { employeeCode: { contains: search, mode: 'insensitive' } }
    ]
  }
  
  if (status) where.status = status
  if (jabatanId) where.jabatanId = jabatanId
  
  const [employees, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      include: {
        jabatan: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.employee.count({ where })
  ])
  
  await createAuditLog(event, 'EMPLOYEE_LIST_VIEWED', 'Employee')
  
  return {
    success: true,
    data: employees,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  }
})