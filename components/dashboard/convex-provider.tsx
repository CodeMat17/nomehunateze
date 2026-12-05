"use client"

import { ConvexReactClient } from "convex/react"
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react"
import { Toaster } from "sonner"
import { useTheme } from "next-themes"
import { authClient } from "@/lib/auth-client"

// No expectAuth: it pauses all queries until a sign-in that never comes for a
// signed-out visitor. The shell waits on useConvexAuth() instead.
const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!)

export function ConvexClientProvider({
  children,
  initialToken,
}: {
  children: React.ReactNode
  initialToken?: string | null
}) {
  const { resolvedTheme } = useTheme()
  return (
    <ConvexBetterAuthProvider client={convex} authClient={authClient} initialToken={initialToken}>
      {children}
      <Toaster
        position="bottom-right"
        theme={resolvedTheme === "light" ? "light" : "dark"}
        toastOptions={{ className: "!rounded-xl !border-border !font-sans" }}
      />
    </ConvexBetterAuthProvider>
  )
}
