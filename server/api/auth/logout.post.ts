import { createAuditLog } from "~~/server/utils/audit"

export default defineEventHandler(async (event) => {
  const user = event.context.user
  
  deleteCookie(event, 'auth_token')
  
  if (user) {
    await createAuditLog(event, 'USER_LOGOUT', 'User', user.id)
  }
  
  return {
    success: true,
    message: 'Logged out successfully'
  }
})