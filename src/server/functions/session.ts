// Session lookup usable from route beforeLoad (runs on the server during SSR
// and on the client during navigation). Strategy-agnostic via authStrategy.
import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { socialProvidersConfigured } from '@/lib/auth'
import { authStrategy } from '@/lib/auth-strategy'
import { AUTH_STRATEGY, registerGate } from '@/lib/config'

export const getSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const request = getRequest()
    return authStrategy.getSession(request.headers)
  },
)

// Single client-facing config surface: which OAuth providers exist (so the
// UI hides buttons that would 500), the active strategy, its capabilities,
// and the registration-gate name (NOT its value) so the register page can
// show/attach the invite-token field. Pages never read config directly.
export const getAuthProviders = createServerFn({ method: 'GET' }).handler(
  async () => {
    const oauth = authStrategy.capabilities.oauth
    return {
      google: oauth ? socialProvidersConfigured.google : false,
      github: oauth ? socialProvidersConfigured.github : false,
      strategy: AUTH_STRATEGY,
      capabilities: authStrategy.capabilities,
      registerGate: {
        enabled: registerGate.enabled,
        headerName: registerGate.headerName,
      },
    }
  },
)
