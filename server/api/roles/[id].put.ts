import z from "zod"
import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

const updateRoleSchema = z.object({
  name: z.string().min(3).optional(),
  description: z.string().optional().nullable(),
  permissionIds: z.array(z.string().uuid()).optional()
})

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.ROLE_UPDATE)(event)
  
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  
  const validated = updateRoleSchema.parse(body)
  
  if (validated.name) {
    const existingRole = await prisma.role.findFirst({
      where: {
        name: validated.name,
        NOT: { id }
      }
    })
    
    if (existingRole) {
      throw createError({
        statusCode: 400,
        message: 'Role name already exists'
      })
    }
  }
  
  const updateData: any = {}
  if (validated.name) updateData.name = validated.name
  if (validated.description !== undefined) updateData.description = validated.description
  
  if (validated.permissionIds) {
    await prisma.rolePermission.deleteMany({
      where: { roleId: id }
    })
    
    updateData.permissions = {
      create: validated.permissionIds.map(permissionId => ({
        permissionId
      }))
    }
  }
  
  const role = await prisma.role.update({
    where: { id },
    data: updateData,
    include: {
      permissions: {
        include: {
          permission: true
        }
      }
    }
  })
  
  await createAuditLog(event, 'ROLE_UPDATED', 'Role', role.id, { updated: Object.keys(validated) })
  
  return {
    success: true,
    data: role
  }
})