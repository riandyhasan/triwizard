// Catch-all auth handler. ALL auth HTTP (both strategies) flows through here,
// so it is the single chokepoint for the registration gate.
import { createFileRoute } from '@tanstack/react-router'
import { authStrategy } from '@/lib/auth-strategy'
import { RegisterGateError, assertRegisterAllowed } from '@/lib/register-guard'

async function handlePost({ request }: { request: Request }) {
  // Gate sign-up only — never /sign-in. The guard reads headers/URL only, so
  // the body stream stays intact for the downstream handler.
  if (new URL(request.url).pathname.includes('/sign-up')) {
    try {
      assertRegisterAllowed(request)
    } catch (e) {
      if (e instanceof RegisterGateError) return e.response
      throw e
    }
  }
  return authStrategy.handler(request)
}

export const Route = createFileRoute('/api/auth/$')({
  server: {
    handlers: {
      GET: ({ request }) => authStrategy.handler(request),
      POST: handlePost,
    },
  },
})
