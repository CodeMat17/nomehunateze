import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getToken } from "@/lib/auth-server"
import { ConvexClientProvider } from "@/components/dashboard/convex-provider"
import { DashboardShell } from "@/components/dashboard/shell"

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Nomeh CMS" },
  robots: { index: false, follow: false },
}

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const token = await getToken().catch(() => undefined)
  // A cookie without a valid session (expired, or left by another app on
  // localhost) gets past the proxy check; send it to sign in from the server.
  if (!token) redirect("/sign-in")
  return (
    <ConvexClientProvider initialToken={token}>
      <DashboardShell>{children}</DashboardShell>
    </ConvexClientProvider>
  )
}
