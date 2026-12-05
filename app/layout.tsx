import type { Metadata, Viewport } from "next"
import { Fraunces, Manrope } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/theme-provider"
import { getSite } from "@/lib/cms"
import { SITE_URL } from "@/lib/site"

// Fraunces: a high-contrast variable display serif with optical sizing.
// Manrope: a clean geometric sans for body copy and UI.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
})

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
})

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSite()
  const title = `${settings.siteName} — The Community of Four Ancestral Villages`
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${settings.siteName}` },
    description: settings.description,
    applicationName: settings.siteName,
    keywords: settings.keywords,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "en_NG",
      siteName: settings.siteName,
      title,
      description: settings.description,
      url: "/",
    },
    twitter: { card: "summary_large_image", title, description: settings.description },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    category: "heritage",
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = {
  themeColor: "#110f0c",
  colorScheme: "dark light",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" suppressHydrationWarning className={`${fraunces.variable} ${manrope.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
