// The auth strategy seam. Both Better Auth and the custom self-created login
// implement this so the rest of the app (middleware, session fn, catch-all
// route) is strategy-agnostic. The active strategy is chosen by config.

export type StrategyUser = {
  id: string
  name: string
  email: string
  image: string | null
  emailVerified: boolean
}

export type StrategySession = { user: StrategyUser } | null

export type AuthCapabilities = {
  changePassword: boolean
  changeEmail: boolean
  oauth: boolean
}

export interface AuthStrategy {
  // Resolve the session from request headers (cookie). Used by the auth
  // middleware, the getSession server fn, and the document download route.
  getSession: (headers: Headers) => Promise<StrategySession>
  // HTTP handler mounted at /api/auth/* — all auth traffic flows through it.
  handler: (request: Request) => Promise<Response>
  readonly capabilities: AuthCapabilities
}
