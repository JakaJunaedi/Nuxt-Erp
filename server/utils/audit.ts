import type { AuthUser } from '~~/types/auth'
import { prisma } from './db'

export async function createAuditLog(
  event: any,
  action: string,
  entity?: string,
  entityId?: string,
  metadata?: any
) {
  const user = event.context.user as AuthUser | undefined
  const req = event.node.req
  
  await prisma.auditLog.create({
    data: {
      userId: user?.id,
      action,
      entity,
      entityId,
      method: event.method,
      path: getRequestURL(event).pathname,
      statusCode: event.node.res.statusCode,
      ip: getHeader(event, 'x-forwarded-for') || req.socket.remoteAddress,
      userAgent: getHeader(event, 'user-agent'),
      metadata: metadata || {}
    }
  })
}