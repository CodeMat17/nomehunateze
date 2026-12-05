import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { SignInForm } from "@/components/dashboard/sign-in-form"

export const metadata: Metadata = {
  title: "Staff sign in",
  robots: { index: false, follow: false },
}

export default async function SignInPage(props: PageProps<"/sign-in">) {
  const { next } = await props.searchParams
  const target = typeof next === "string" && next.startsWith("/dashboard") ? next : "/dashboard"

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative isolate hidden overflow-hidden bg-uli text-nzu lg:block">
        <Image src="/images/hero-dancers.webp" alt="" fill sizes="50vw" className="-z-10 object-cover opacity-60" preload />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-uli via-uli/50 to-uli/20" aria-hidden />
        <div className="noise pointer-events-none absolute inset-0 -z-10 opacity-[0.14]" aria-hidden />
        <div className="flex h-full flex-col justify-between p-12">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.webp" alt="" width={44} height={44} className="size-11 rounded-full" />
            <span className="font-heading text-2xl">Nomeh</span>
          </Link>
          <div>
            <p className="text-[0.68rem] font-semibold tracking-[0.4em] text-gold uppercase">Nomeh Studio</p>
            <p className="mt-5 max-w-md font-heading text-5xl leading-[1.02] font-light tracking-[-0.035em]">
              Keepers of the <em className="accent">living story</em> of our people.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-background px-6 py-16">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-12 flex items-center gap-3 lg:hidden">
            <Image src="/logo.webp" alt="" width={40} height={40} className="size-10 rounded-full" />
            <span className="font-heading text-xl">Nomeh</span>
          </Link>
          <SignInForm next={target} />
        </div>
      </div>
    </main>
  )
}
