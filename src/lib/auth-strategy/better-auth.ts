// Better Auth strategy: a thin adapter over the existing `auth` instance.
// src/lib/auth.ts stays verbatim (it's the @better-auth/cli config source).
import { auth, socialProvidersConfigured } from '@/lib/auth'
import type { AuthStrategy } from './types'

export const betterAuthStrategy: AuthStrategy = {
  async getSession(headers) {
    const s = await auth.api.getSession({ headers })
    if (!s?.user) return null
    return {
      user: {
        id: s.user.id,
        name: s.user.name,
        email: s.user.email,
        image: s.user.image ?? null,
        emailVerified: s.user.emailVerified,
      },
    }
  },
  handler: (request) => auth.handler(request),
  capabilities: {
    changePassword: true,
    changeEmail: true,
    oauth:
      socialProvidersConfigured.google || socialProvidersConfigured.github,
  },
}
