import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { authClient } from '@/lib/auth-client'
import { useTheme, type Theme } from '@/components/theme-provider'
import { deleteAccount, exportUserData } from '@/server/functions/account'
import { getAuthProviders } from '@/server/functions/session'

export const Route = createFileRoute('/_authed/settings')({
  loader: () => getAuthProviders(),
  component: SettingsPage,
})

function SettingsPage() {
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()
  const { capabilities } = Route.useLoaderData()

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwBusy, setPwBusy] = useState(false)
  const [email, setEmail] = useState('')
  const [emailBusy, setEmailBusy] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [delBusy, setDelBusy] = useState(false)

  async function changePassword(e: React.FormEvent) {
    e.preventDefault()
    if (pw.next.length < 8)
      return toast.error('New password must be at least 8 characters')
    if (pw.next !== pw.confirm)
      return toast.error('New passwords do not match')
    setPwBusy(true)
    const { error } = await authClient.changePassword({
      currentPassword: pw.current,
      newPassword: pw.next,
      revokeOtherSessions: true,
    })
    setPwBusy(false)
    if (error) return toast.error(error.message ?? 'Could not change password')
    setPw({ current: '', next: '', confirm: '' })
    toast.success('Password changed')
  }

  async function changeEmail(e: React.FormEvent) {
    e.preventDefault()
    setEmailBusy(true)
    const { error } = await authClient.changeEmail({
      newEmail: email,
      callbackURL: '/settings',
    })
    setEmailBusy(false)
    if (error) return toast.error(error.message ?? 'Could not change email')
    setEmail('')
    toast.success('Check your current inbox to confirm the change')
  }

  async function doExport() {
    const data = await exportUserData()
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download = 'triwizard-export.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success('Data exported')
  }

  async function doDelete() {
    setDelBusy(true)
    try {
      await deleteAccount({ data: { confirm: 'DELETE' } })
      await authClient.signOut()
      navigate({ to: '/login' })
    } catch {
      setDelBusy(false)
      toast.error('Could not delete account')
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="cur">Current password</Label>
              <Input
                id="cur"
                type="password"
                autoComplete="current-password"
                value={pw.current}
                onChange={(e) =>
                  setPw((p) => ({ ...p, current: e.target.value }))
                }
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="np">New password</Label>
                <Input
                  id="np"
                  type="password"
                  autoComplete="new-password"
                  value={pw.next}
                  onChange={(e) =>
                    setPw((p) => ({ ...p, next: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cp">Confirm new password</Label>
                <Input
                  id="cp"
                  type="password"
                  autoComplete="new-password"
                  value={pw.confirm}
                  onChange={(e) =>
                    setPw((p) => ({ ...p, confirm: e.target.value }))
                  }
                />
              </div>
            </div>
            <Button type="submit" disabled={pwBusy}>
              {pwBusy ? 'Saving…' : 'Update password'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Update email</CardTitle>
          <CardDescription>
            {capabilities.changeEmail
              ? 'A confirmation link is sent to your current address.'
              : 'Email changes are not available with the current sign-in method.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {capabilities.changeEmail ? (
            <form
              onSubmit={changeEmail}
              className="flex flex-wrap items-end gap-2"
            >
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="ne">New email</Label>
                <Input
                  id="ne"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={emailBusy || !email}>
                {emailBusy ? 'Sending…' : 'Send confirmation'}
              </Button>
            </form>
          ) : (
            <p className="text-muted-foreground text-sm">
              Not available in this mode.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Label htmlFor="theme">Theme</Label>
            <Select
              value={theme}
              onValueChange={(v) => setTheme(v as Theme)}
            >
              <SelectTrigger id="theme" className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle>Privacy &amp; data</CardTitle>
          <CardDescription>
            Export everything we store, or permanently delete your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" onClick={doExport}>
            Export my data (JSON)
          </Button>
          <div className="border-destructive/40 space-y-2 rounded-md border p-3">
            <p className="text-sm font-medium">Delete account</p>
            <p className="text-muted-foreground text-sm">
              This permanently removes your account, applications,
              transitions and documents. Type{' '}
              <code className="font-mono">DELETE</code> to confirm.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-40"
              />
              <Button
                variant="destructive"
                disabled={confirmText !== 'DELETE' || delBusy}
                onClick={doDelete}
              >
                {delBusy ? 'Deleting…' : 'Delete my account'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
