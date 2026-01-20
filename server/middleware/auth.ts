// server/middleware/auth.ts
import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'
import type { AuthUser } from '~~/types/auth'

const prisma = new PrismaClient()

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname
  
  // Skip auth for login/register endpoints
  if (path.startsWith('/api/auth/login') || path.startsWith('/api/auth/register')) {
    return
  }
  
  // Skip auth for non-api routes
  if (!path.startsWith('/api/')) {
    return
  }
  
  const token = getCookie(event, 'auth_token') || 
                getHeader(event, 'authorization')?.replace('Bearer ', '')
  
  if (!token) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized - No token provided'
    })
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as { userId: string }
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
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
        message: 'User not found'
      })
    }
    
    const roles = user.roles.map(ur => ur.role.name)
    const permissions = user.roles.flatMap(ur => 
      ur.role.permissions.map(rp => rp.permission.name)
    )
    
    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      roles,
      permissions: [...new Set(permissions)]
    }
    
    event.context.user = authUser
  } catch (error) {
    throw createError({
      statusCode: 401,
      message: 'Invalid token'
    })
  }
})