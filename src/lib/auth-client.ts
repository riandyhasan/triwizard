// Strategy-agnostic auth client. Both Better Auth and the custom strategy
// expose the same /api/auth/* paths and a 2xx/non-2xx contract, so one tiny
// fetch wrapper serves both. Same public surface the components already use
// (signIn.email, signUp.email, signIn.social, signOut, changePassword,
// changeEmail) returning { data, error }.
type AuthError = { message: string } | null
type AuthResult = { data: unknown; error: AuthError }

function strField(data: unknown, key: string): string | null {
  if (data && typeof data === 'object' && key in data) {
    const v = (data as Record<string, unknown>)[key]
    if (typeof v === 'string') return v
  }
  return null
}

async function post(
  path: string,
  body: unknown,
  opts?: { headers?: Record<string, string> },
): Promise<AuthResult> {
  let res: Response
  try {
    res = await fetch(`/api/auth/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(opts?.headers ?? {}) },
      body: JSON.stringify(body ?? {}),
      credentials: 'same-origin',
    })
  } catch {
    return { data: null, error: { message: 'Network error' } }
  }
  const data: unknown = await res.json().catch(() => null)
  if (res.ok) return { data, error: null }
  return {
    data: null,
    error: { message: strField(data, 'message') ?? 'Request failed' },
  }
}

export const authClient = {
  signIn: {
    email: (body: {
      email: string
      password: string
      rememberMe?: boolean
    }) => post('sign-in/email', body),
    // OAuth (Better Auth only). Server returns { url } to redirect to.
    social: async (body: { provider: string; callbackURL?: string }) => {
      const r = await post('sign-in/social', body)
      const url = strField(r.data, 'url')
      if (url) window.location.href = url
      return r
    },
  },
  signUp: {
    email: (
      body: { name: string; email: string; password: string },
      opts?: { headers?: Record<string, string> },
    ) => post('sign-up/email', body, opts),
  },
  signOut: () => post('sign-out', {}),
  changePassword: (body: {
    currentPassword: string
    newPassword: string
    revokeOtherSessions?: boolean
  }) => post('change-password', body),
  changeEmail: (body: { newEmail: string; callbackURL?: string }) =>
    post('change-email', body),
  // Not used for route guards (those use the getSession server fn). Stub kept
  // so the historical export surface is unchanged.
  useSession: () => ({ data: null, isPending: false, error: null }),
}

export const { signIn, signUp, signOut, useSession } = authClient
