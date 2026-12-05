"use client"

import { useState } from "react"
import { useQuery } from "convex/react"
import { toast } from "sonner"
import { api } from "@/convex/_generated/api"
import { authClient } from "@/lib/auth-client"
import { Card, Field, Input, PageHeader } from "@/components/dashboard/kit"
import { Button } from "@/components/ui/button"

export default function AccountPage() {
  const viewer = useQuery(api.auth.viewer)
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const mismatch = confirm.length > 0 && next !== confirm
  const tooShort = next.length > 0 && next.length < 10

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Account" title="Your account" description={viewer ? `Signed in as ${viewer.email}` : undefined} />
      <Card title="Change password" description="Use at least 10 characters. Other devices are signed out." className="max-w-xl">
        <form
          className="space-y-5"
          onSubmit={async (e) => {
            e.preventDefault()
            if (mismatch || tooShort) return
            setPending(true)
            setError(null)
            const res = await authClient.changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: true })
            setPending(false)
            if (res.error) {
              setError(res.error.code === "INVALID_PASSWORD" ? "Your current password is incorrect." : (res.error.message ?? "Could not change the password."))
              return
            }
            setCurrent("")
            setNext("")
            setConfirm("")
            toast.success("Password changed")
          }}
        >
          {/* Hidden username helps password managers save the new password. */}
          <input type="email" name="username" autoComplete="username" value={viewer?.email ?? ""} readOnly hidden />
          <Field label="Current password">
            {(id) => <Input id={id} type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />}
          </Field>
          <Field label="New password" help={tooShort ? "At least 10 characters." : undefined}>
            {(id) => (
              <Input id={id} type="password" autoComplete="new-password" required minLength={10} value={next} onChange={(e) => setNext(e.target.value)} aria-invalid={tooShort || undefined} />
            )}
          </Field>
          <Field label="Confirm new password" help={mismatch ? "The passwords do not match." : undefined}>
            {(id) => (
              <Input id={id} type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={mismatch || undefined} />
            )}
          </Field>
          {error && (
            <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="h-10 px-5" disabled={pending || !current || !next || mismatch || tooShort}>
            {pending ? "Saving…" : "Change password"}
          </Button>
        </form>
      </Card>
    </div>
  )
}
