// server/api/auth/register.post.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { createAuditLog } from '~~/server/utils/audit'

const prisma = new PrismaClient()

const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(3),
  password: z.string().min(8),
  roleIds: z.array(z.string()).optional()
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  const validated = registerSchema.parse(body)
  
  const existingUser = await prisma.user.findUnique({
    where: { email: validated.email }
  })
  
  if (existingUser) {
    throw createError({
      statusCode: 400,
      message: 'Email already registered'
    })
  }
  
  const hashedPassword = await bcrypt.hash(validated.password, 10)
  
  const user = await prisma.user.create({
    data: {
      email: validated.email,
      name: validated.name,
      password: hashedPassword,
      roles: validated.roleIds ? {
        create: validated.roleIds.map(roleId => ({
          roleId
        }))
      } : undefined
    },
    include: {
      roles: {
        include: {
          role: true
        }
      }
    }
  })
  
  await createAuditLog(event, 'USER_REGISTERED', 'User', user.id)
  
  const { password, ...userWithoutPassword } = user
  
  return {
    success: true,
    data: userWithoutPassword
  }
})