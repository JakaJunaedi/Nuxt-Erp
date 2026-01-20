import { z } from 'zod'
import { createAuditLog } from '~~/server/utils/audit'
import { prisma } from '~~/server/utils/db'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { requirePermission } from '~~/server/utils/requirePermission'

const createRoleSchema = z.object({
  name: z.string().min(3),
  description: z.string().optional(),
  permissionIds: z.array(z.string().uuid()).optional()
})

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.ROLE_CREATE)(event)
  
  const body = await readBody(event)
  const validated = createRoleSchema.parse(body)
  
  const existingRole = await prisma.role.findUnique({
    where: { name: validated.name }
  })
  
  if (existingRole) {
    throw createError({
      statusCode: 400,
      message: 'Role name already exists'
    })
  }
  
  const role = await prisma.role.create({
    data: {
      name: validated.name,
      description: validated.description,
      permissions: validated.permissionIds ? {
        create: validated.permissionIds.map(permissionId => ({
          permissionId
        }))
      } : undefined
    },
    include: {
      permissions: {
        include: {
          permission: true
        }
      }
    }
  })
  
  await createAuditLog(event, 'ROLE_CREATED', 'Role', role.id, { name: role.name })
  
  return {
    success: true,
    data: role
  }
})