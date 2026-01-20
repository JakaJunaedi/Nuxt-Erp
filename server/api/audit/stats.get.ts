import { prisma } from "~~/server/utils/db"
import { PERMISSIONS } from "~~/server/utils/permissions"
import { requirePermission } from "~~/server/utils/requirePermission"

export default defineEventHandler(async (event) => {
  await requirePermission(PERMISSIONS.AUDIT_VIEW)(event)
  
  const query = getQuery(event)
  const days = parseInt(query.days as string) || 7
  
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)
  
  const [totalLogs, actionStats, entityStats, userStats] = await Promise.all([
    prisma.auditLog.count({
      where: {
        createdAt: { gte: startDate }
      }
    }),
    prisma.auditLog.groupBy({
      by: ['action'],
      where: {
        createdAt: { gte: startDate }
      },
      _count: true,
      orderBy: {
        _count: {
          action: 'desc'
        }
      },
      take: 10
    }),
    prisma.auditLog.groupBy({
      by: ['entity'],
      where: {
        createdAt: { gte: startDate },
        entity: { not: null }
      },
      _count: true,
      orderBy: {
        _count: {
          entity: 'desc'
        }
      }
    }),
    prisma.auditLog.groupBy({
      by: ['userId'],
      where: {
        createdAt: { gte: startDate },
        userId: { not: null }
      },
      _count: true,
      orderBy: {
        _count: {
          userId: 'desc'
        }
      },
      take: 10
    })
  ])
  
  const userIds = userStats.map(u => u.userId).filter(Boolean) as string[]
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, name: true, email: true }
  })
  
  const userStatsWithDetails = userStats.map(stat => ({
    ...stat,
    user: users.find(u => u.id === stat.userId)
  }))
  
  return {
    success: true,
    data: {
      totalLogs,
      actionStats,
      entityStats,
      userStats: userStatsWithDetails
    }
  }
})