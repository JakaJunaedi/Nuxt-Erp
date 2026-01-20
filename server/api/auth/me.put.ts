import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '~~/server/utils/db'
import { createAuditLog } from '~~/server/utils/audit'

const updateProfileSchema = z.object({
    name: z.string().min(3).optional(),
    email: z.string().email().optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8).optional()
}).refine(data => {
    // If newPassword is provided, currentPassword must also be provided
    if (data.newPassword && !data.currentPassword) {
        return false
    }
    return true
}, {
    message: 'Current password is required when changing password',
    path: ['currentPassword']
})

export default defineEventHandler(async (event) => {
    const sessionUser = event.context.user

    if (!sessionUser) {
        throw createError({
            statusCode: 401,
            message: 'Unauthorized'
        })
    }

    const body = await readBody(event)
    const validated = updateProfileSchema.parse(body)

    // Fetch current user with password for verification
    const currentUser = await prisma.user.findUnique({
        where: { id: sessionUser.id }
    })

    if (!currentUser) {
        throw createError({
            statusCode: 404,
            message: 'User not found'
        })
    }

    const updateData: any = {}

    // Update name if provided
    if (validated.name) {
        updateData.name = validated.name
    }

    // Update email if provided
    if (validated.email) {
        // Check if email is already taken by another user
        if (validated.email !== currentUser.email) {
            const existingUser = await prisma.user.findUnique({
                where: { email: validated.email }
            })

            if (existingUser) {
                throw createError({
                    statusCode: 400,
                    message: 'Email is already in use'
                })
            }
        }
        updateData.email = validated.email
    }

    // Update password if provided
    if (validated.newPassword && validated.currentPassword) {
        // Verify current password
        const isValidPassword = await bcrypt.compare(validated.currentPassword, currentUser.password)

        if (!isValidPassword) {
            throw createError({
                statusCode: 400,
                message: 'Current password is incorrect'
            })
        }

        updateData.password = await bcrypt.hash(validated.newPassword, 10)
    }

    // Only update if there are changes
    if (Object.keys(updateData).length === 0) {
        throw createError({
            statusCode: 400,
            message: 'No changes provided'
        })
    }

    const user = await prisma.user.update({
        where: { id: sessionUser.id },
        data: updateData,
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

    await createAuditLog(event, 'PROFILE_UPDATED', 'User', user.id, { updated: Object.keys(updateData) })

    const { password, ...userWithoutPassword } = user

    return {
        success: true,
        data: userWithoutPassword
    }
})
