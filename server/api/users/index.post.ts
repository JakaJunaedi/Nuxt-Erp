import { createAuditLog } from "~~/server/utils/audit"
import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const createUserSchema = z.object({
  email: z.string().email('Email invalid'),
  name: z.string().min(3, 'Name minimal 3 characters'),
  password: z.string().min(8, 'Password minimal 8 characters'),
  roles: z.array(z.enum(['SUPER_ADMIN', 'HR_MANAGER', 'HR_STAFF', 'EMPLOYEE'])).min(1, 'Minimal 1 role')
})

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.USER_CREATE)(event)

  try {
    const body = await readBody(event)
    const validatedData = createUserSchema.parse(body)

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email }
    })

    if (existingUser) {
      throw createError({
        statusCode: 409,
        message: 'Email already exists'
      })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10)

    // Get or create roles
    const roleRecords = await Promise.all(
      validatedData.roles.map(async (roleName) => {
        let role = await prisma.role.findUnique({
          where: { name: roleName }
        })

        if (!role) {
          role = await prisma.role.create({
            data: {
              name: roleName,
              description: roleName === 'SUPER_ADMIN' 
                ? 'Full system access' 
                : roleName === 'HR_MANAGER'
                ? 'HR management access'
                : roleName === 'HR_STAFF'
                ? 'HR staff access'
                : 'Regular employee access'
            }
          })
        }

        return role
      })
    )

    // Create user with roles in transaction
    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        name: validatedData.name,
        password: hashedPassword,
        roles: {
          create: roleRecords.map(role => ({
            roleId: role.id
          }))
        }
      },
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
        },
        employee: true
      }
    })

    await createAuditLog(event, 'USER_CREATED', 'User', user.id)

    const { password, ...userWithoutPassword } = user

    return {
      success: true,
      message: 'User successfully created',
      data: {
        ...userWithoutPassword,
        roles: user.roles.map(ur => ur.role)
      }
    }

  } catch (error: any) {
    if (error.name === 'ZodError') {
      throw createError({
        statusCode: 400,
        message: 'Validation failed',
        data: error.errors
      })
    }

    if (error.code === 'P2002') {
      throw createError({
        statusCode: 409,
        message: 'Email already exists'
      })
    }

    if (error.statusCode) {
      throw error
    }

    throw createError({
      statusCode: 500,
      message: 'Terjadi kesalahan pada server',
      data: error.message
    })
  }
})