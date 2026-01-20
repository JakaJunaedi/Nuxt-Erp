// server/api/auth/login.post.ts
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { createAuditLog } from '~~/server/utils/audit'
import { prisma } from '~~/server/utils/db'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  const validated = loginSchema.parse(body)
  
  const user = await prisma.user.findUnique({
    where: { email: validated.email },
    include: {
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true
                }
              }
            }
          }
        }
      }
    }
  })
  
  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Invalid credentials'
    })
  }
  
  const validPassword = await bcrypt.compare(validated.password, user.password)
  
  if (!validPassword) {
    throw createError({
      statusCode: 401,
      message: 'Invalid credentials'
    })
  }
  
  const token = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '7d' }
  )
  
  setCookie(event, 'auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    sameSite: 'lax'
  })
  
  await createAuditLog(event, 'USER_LOGIN', 'User', user.id)
  
  const { password, ...userWithoutPassword } = user
  
  return {
    success: true,
    data: {
      user: userWithoutPassword,
      token
    }
  }
})