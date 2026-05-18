// Session lookup usable from route beforeLoad (runs on the server during SSR
// and on the client during navigation).
import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { auth } from '@/lib/auth'
import { socialProvidersConfigured } from '@/lib/auth'

export const getSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const request = getRequest()
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) return null
    return {
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
        emailVerified: session.user.emailVerified,
      },
    }
  },
)

// Exposes which OAuth providers have credentials so the UI can hide buttons
// that would otherwise 500.
export const getAuthProviders = createServerFn({ method: 'GET' }).handler(
  async () => socialProvidersConfigured,
)
