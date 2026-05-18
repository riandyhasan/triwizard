import { useState } from 'react'
import {
  Link,
  createFileRoute,
  redirect,
  useNavigate,
} from '@tanstack/react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'
import { registerSchema } from '@/lib/validators'
import { getAuthProviders, getSession } from '@/server/functions/session'
import { OAuthButtons } from '@/components/auth/oauth-buttons'

export const Route = createFileRoute('/register')({
  beforeLoad: async () => {
    const session = await getSession()
    if (session) throw redirect({ to: '/' })
  },
  loader: () => getAuthProviders(),
  component: RegisterPage,
})

type Field = 'name' | 'email' | 'password' | 'confirmPassword' | 'inviteToken'

function RegisterPage() {
  const providers = Route.useLoaderData()
  const navigate = useNavigate()
  const gate = providers.registerGate
  const [values, setValues] = useState<Record<Field, string>>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    inviteToken: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = registerSchema.safeParse(values)
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        fieldErrors[String(issue.path[0])] = issue.message
      }
      setErrors(fieldErrors)
      return
    }
    if (gate.enabled && !values.inviteToken.trim()) {
      setErrors({ inviteToken: 'An invite token is required to register' })
      return
    }
    setErrors({})
    setPending(true)
    const { error } = await authClient.signUp.email(
      {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
      gate.enabled
        ? { headers: { [gate.headerName]: values.inviteToken.trim() } }
        : undefined,
    )
    setPending(false)
    if (error) {
      toast.error(error.message ?? 'Registration failed')
      return
    }
    // Custom strategy auto-creates a session (no email verification);
    // Better Auth requires email verification first.
    if (providers.strategy === 'custom') {
      navigate({ to: '/' })
      return
    }
    setDone(true)
  }

  if (done) {
    return (
      <div className="bg-muted/30 flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-xl">Check your email</CardTitle>
            <CardDescription>
              We sent a verification link to {values.email}. Verify to sign in.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/login">Back to sign in</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const fields: Array<{
    name: Field
    label: string
    type: string
    autoComplete: string
  }> = [
    { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
    { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      autoComplete: 'new-password',
    },
    {
      name: 'confirmPassword',
      label: 'Confirm password',
      type: 'password',
      autoComplete: 'new-password',
    },
  ]
  if (gate.enabled) {
    fields.push({
      name: 'inviteToken',
      label: 'Invite token',
      type: 'text',
      autoComplete: 'off',
    })
  }

  return (
    <div className="bg-muted/30 flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">Create your account</CardTitle>
          <CardDescription>Start tracking your job search</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {fields.map((f) => (
              <div key={f.name} className="space-y-2">
                <Label htmlFor={f.name}>{f.label}</Label>
                <Input
                  id={f.name}
                  type={f.type}
                  autoComplete={f.autoComplete}
                  value={values[f.name]}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [f.name]: e.target.value }))
                  }
                  aria-invalid={!!errors[f.name]}
                />
                {errors[f.name] ? (
                  <p className="text-destructive text-xs">{errors[f.name]}</p>
                ) : null}
              </div>
            ))}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? 'Creating account…' : 'Create account'}
            </Button>
          </form>
          <OAuthButtons providers={providers} />
          <p className="text-muted-foreground text-center text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-foreground underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
