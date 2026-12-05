"use client"

import { useState } from "react"
import { ArrowRight, Eye, EyeOff } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { Field, Input, Spinner } from "@/components/dashboard/kit"

/** Sign-in only. Accounts are created by administrators in Team & access. */
export function SignInForm({ next }: { next: string }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setPending(true)
    const result = await authClient.signIn.email({ email: email.trim(), password })
    if (result.error) {
      setPending(false)
      setError(
        result.error.status === 401 || result.error.code === "INVALID_EMAIL_OR_PASSWORD"
          ? "That email and password do not match."
          : result.error.status === 403
            ? "This account does not have dashboard access."
            : (result.error.message ?? "Could not sign you in. Try again.")
      )
      return
    }
    // Full navigation so the dashboard starts with a fresh server-side token.
    window.location.assign(next)
  }

  return (
    <div>
      <p className="text-[0.65rem] font-semibold tracking-[0.3em] text-primary uppercase">Administrators only</p>
      <h1 className="mt-3 font-heading text-4xl font-light tracking-[-0.03em]">Welcome back</h1>
      <p className="mt-2 text-sm text-muted-foreground">Sign in to manage the Nomeh Unateze website.</p>

      <form onSubmit={submit} className="mt-10 space-y-5" noValidate>
        <Field label="Email">
          {(id) => (
            <Input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" inputMode="email" required />
          )}
        </Field>
        <Field label="Password">
          {(id) => (
            <div className="relative">
              <Input
                id={id}
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
              </button>
            </div>
          )}
        </Field>

        {error && (
          <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || !email || !password}
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-60"
        >
          {pending ? <Spinner /> : null}
          Sign in
          {!pending && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />}
        </button>
      </form>

      <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
        There is no public sign-up. Accounts are created by the site administrator; if you have forgotten your password, ask them to
        reset it.
      </p>
    </div>
  )
}
