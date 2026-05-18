import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'

type Providers = { google: boolean; github: boolean }

export function OAuthButtons({ providers }: { providers: Providers }) {
  if (!providers.google && !providers.github) return null

  async function social(provider: 'google' | 'github') {
    await authClient.signIn.social({ provider, callbackURL: '/' })
  }

  return (
    <div className="space-y-2">
      <div className="text-muted-foreground flex items-center gap-2 text-xs">
        <span className="bg-border h-px flex-1" />
        or continue with
        <span className="bg-border h-px flex-1" />
      </div>
      <div className="grid gap-2">
        {providers.google ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => social('google')}
          >
            Continue with Google
          </Button>
        ) : null}
        {providers.github ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => social('github')}
          >
            Continue with GitHub
          </Button>
        ) : null}
      </div>
    </div>
  )
}
