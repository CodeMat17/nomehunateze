import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
}

export default function NotFound() {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-uli px-5 py-20 text-center text-nzu">
      <div className="noise pointer-events-none absolute inset-0 -z-10 opacity-[0.14]" aria-hidden />
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 font-heading text-[clamp(10rem,40vw,34rem)] leading-none font-light text-nzu/[0.04] select-none"
      >
        404
      </p>
      <div>
        <Image src="/logo.webp" alt="" width={72} height={72} className="mx-auto size-18 rounded-full" />
        <p className="mt-10 text-[0.68rem] font-semibold tracking-[0.42em] text-gold uppercase">Page not found</p>
        <h1 className="mt-6 text-[clamp(2.6rem,7vw,5rem)] leading-[0.98] font-light tracking-[-0.04em]">
          This path is not in <em className="accent">Nomeh</em>
        </h1>
        <p className="mx-auto mt-6 max-w-md text-nzu/80">Even the masquerade returns home. Let us guide you back.</p>
        <Link
          href="/"
          className="mt-10 inline-flex h-14 items-center rounded-full bg-gold px-8 text-xs font-bold tracking-[0.2em] text-uli uppercase transition-transform hover:-translate-y-0.5"
        >
          Return home
        </Link>
      </div>
    </main>
  )
}
