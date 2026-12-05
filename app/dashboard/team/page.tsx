"use client"

import { useState } from "react"
import { useAction, useMutation, useQuery } from "convex/react"
import { Check, Copy, KeyRound, ShieldCheck, Trash2, UserPlus } from "lucide-react"
import { toast } from "sonner"
import { api } from "@/convex/_generated/api"
import type { Role } from "@/convex/lib/validators"
import { Card, Field, Input, LoadingBlock, PageHeader, Select } from "@/components/dashboard/kit"
import { useConfirm } from "@/components/dashboard/confirm"
import { useSave } from "@/components/dashboard/use-save"
import { Button } from "@/components/ui/button"

type Issued = { email: string; password: string; reason: string }

function IssuedPassword({ issued, onDone }: { issued: Issued; onDone: () => void }) {
  const [copied, setCopied] = useState(false)
  return (
    <div role="status" className="rounded-2xl border border-primary/40 bg-primary/5 p-5">
      <p className="text-sm font-medium">{issued.reason}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Share these sign-in details privately with {issued.email}. The password is shown only once; they should change it from
        Account after signing in.
      </p>
      <div className="mt-4 flex items-center gap-2">
        <code className="flex-1 rounded-xl border bg-background px-4 py-3 font-mono text-base tracking-wide select-all">{issued.password}</code>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="size-12"
          aria-label="Copy password"
          onClick={async () => {
            await navigator.clipboard.writeText(issued.password)
            setCopied(true)
            toast.success("Password copied")
          }}
        >
          {copied ? <Check /> : <Copy />}
        </Button>
      </div>
      <Button type="button" variant="ghost" size="lg" className="mt-3 h-9 px-3" onClick={onDone}>
        Done — hide password
      </Button>
    </div>
  )
}

export default function TeamPage() {
  const viewer = useQuery(api.auth.viewer)
  const isAdmin = viewer?.role === "admin"
  const members = useQuery(api.staff.list, isAdmin ? {} : "skip")
  const create = useAction(api.accounts.create)
  const resetPassword = useAction(api.accounts.resetPassword)
  const removeAccount = useAction(api.accounts.remove)
  const setRole = useMutation(api.staff.setRole)
  const confirm = useConfirm()
  const { saving, run } = useSave()
  const [form, setForm] = useState<{ email: string; name: string; role: Role }>({ email: "", name: "", role: "admin" })
  const [issued, setIssued] = useState<Issued | null>(null)

  if (viewer && !isAdmin) return <p className="text-sm text-muted-foreground">Only administrators can manage the team.</p>

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Administration"
        title="Team & access"
        description="There is no public sign-up: only the people you add here can sign in. Admins manage everything except other admins; editors manage content only."
      />

      {issued && <IssuedPassword issued={issued} onDone={() => setIssued(null)} />}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Members" className="lg:col-span-2">
          {!members ? (
            <LoadingBlock />
          ) : (
            <ul className="-my-2 divide-y">
              {members.map((m) => {
                const self = m.email === viewer?.email
                return (
                  <li key={m.email} className="flex flex-wrap items-center gap-4 py-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted font-heading text-lg uppercase" aria-hidden>
                      {(m.name || m.email).charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {m.name || m.email}
                        {self && <span className="ml-2 text-xs font-normal text-muted-foreground">(you)</span>}
                      </p>
                      {m.name && <p className="truncate text-sm text-muted-foreground">{m.email}</p>}
                    </div>
                    {m.superAdmin ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 px-3 py-1 text-xs" title="Set by ADMIN_EMAILS on the server">
                        <ShieldCheck className="size-3.5 text-primary" aria-hidden /> Super-admin
                      </span>
                    ) : m.canManage && m._id ? (
                      <div className="flex items-center gap-1">
                        <Select
                          aria-label={`Role for ${m.email}`}
                          value={m.role}
                          className="h-9 w-28"
                          disabled={!viewer?.superAdmin}
                          onChange={(e) => {
                            const id = m._id
                            if (id) void run(() => setRole({ id, role: e.target.value as Role }), "Role updated")
                          }}
                        >
                          <option value="editor">Editor</option>
                          <option value="admin">Admin</option>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon-lg"
                          aria-label={`Reset password for ${m.email}`}
                          title="Reset password"
                          onClick={async () => {
                            if (
                              await confirm({
                                title: `Reset ${m.email}’s password?`,
                                description: "A new temporary password is issued and they are signed out everywhere.",
                                confirmLabel: "Reset password",
                              })
                            ) {
                              const res = await run(() => resetPassword({ email: m.email }), "New password issued")
                              if (res) setIssued({ email: m.email, password: res.password, reason: `New password for ${m.email}` })
                            }
                          }}
                        >
                          <KeyRound />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-lg"
                          aria-label={`Remove ${m.email}`}
                          title="Remove access"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={async () => {
                            if (
                              await confirm({
                                title: `Remove ${m.email}?`,
                                description: "Their account is deleted and they are signed out immediately.",
                                confirmLabel: "Remove access",
                                destructive: true,
                              })
                            ) {
                              await run(() => removeAccount({ email: m.email }), "Access removed")
                            }
                          }}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    ) : (
                      <span className="rounded-full border px-3 py-1 text-xs text-muted-foreground capitalize">{m.role}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card title="Add a member" description="Creates their account with a temporary password." className="lg:self-start">
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault()
              const email = form.email.trim()
              const res = await run(() => create({ email, name: form.name, role: viewer?.superAdmin ? form.role : "editor" }), "Account created")
              if (res) {
                setIssued({ email, password: res.password, reason: `Account created for ${email}` })
                setForm({ email: "", name: "", role: form.role })
              }
            }}
          >
            <Field label="Full name">
              {(id) => <Input id={id} required autoComplete="off" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
            </Field>
            <Field label="Email">
              {(id) => <Input id={id} type="email" required autoComplete="off" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
            </Field>
            <Field label="Role" help={viewer?.superAdmin ? undefined : "Only the super-admin can add administrators."}>
              {(id) => (
                <Select id={id} value={viewer?.superAdmin ? form.role : "editor"} disabled={!viewer?.superAdmin} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
                  <option value="admin">Admin — settings, content and editors</option>
                  <option value="editor">Editor — content only</option>
                </Select>
              )}
            </Field>
            <Button type="submit" size="lg" className="h-10 w-full" disabled={saving || !form.email.trim() || !form.name.trim()}>
              <UserPlus /> Create account
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
