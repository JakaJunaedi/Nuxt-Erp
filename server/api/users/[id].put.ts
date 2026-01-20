import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { requirePermission } from '~~/server/utils/requirePermission'
import { PERMISSIONS } from '~~/server/utils/permissions'
import { prisma } from '~~/server/utils/db'
import { createAuditLog } from '~~/server/utils/audit'

const updateUserSchema = z.object({
  name: z.string().min(3).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
  roleIds: z.array(z.string()).optional()
})

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.USER_UPDATE)(event)
  
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  
  const validated = updateUserSchema.parse(body)
  
  const existingUser = await prisma.user.findUnique({
    where: { id }
  })
  
  if (!existingUser) {
    throw createError({
      statusCode: 404,
      message: 'User not found'
    })
  }
  
  const updateData: any = {}
  
  if (validated.name) updateData.name = validated.name
  if (validated.email) updateData.email = validated.email
  if (validated.password) {
    updateData.password = await bcrypt.hash(validated.password, 10)
  }
  
  if (validated.roleIds) {
    await prisma.userRole.deleteMany({
      where: { userId: id }
    })
    
    updateData.roles = {
      create: validated.roleIds.map(roleId => ({
        roleId
      }))
    }
  }
  
  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    include: {
      roles: {
        include: {
          role: true
        }
      }
    }
  })
  
  await createAuditLog(event, 'USER_UPDATED', 'User', user.id, { updated: Object.keys(updateData) })
  
  const { password, ...userWithoutPassword } = user
  
  return {
    success: true,
    data: userWithoutPassword
  }
})
