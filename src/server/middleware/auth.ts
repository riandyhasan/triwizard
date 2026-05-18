// Server-function middleware: validates the Better Auth session and injects
// userId into context. userId is NEVER taken from client input — only here.
import { createMiddleware } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { authStrategy } from '@/lib/auth-strategy'

export class UnauthorizedError extends Error {
  constructor() {
    super('UNAUTHORIZED')
    this.name = 'UnauthorizedError'
  }
}

export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const request = getRequest()
    const session = await authStrategy.getSession(request.headers)
    if (!session?.user) throw new UnauthorizedError()
    return next({
      context: { userId: session.user.id, user: session.user },
    })
  },
)
