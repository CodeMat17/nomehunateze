import Link from "next/link"
import { Plus } from "lucide-react"
import type { Faq } from "@/lib/faq"

/*
  One question and answer. A native <details> keeps the answer in the HTML
  whether it is open or closed, so search engines and AI crawlers read every
  answer, and it works without JavaScript. The id lets a link (and the
  FAQPage structured data) point at the exact question.
*/
export function FaqItem({ faq, headingLevel = 3, open }: { faq: Faq; headingLevel?: 3 | 4; open?: boolean }) {
  const Heading = `h${headingLevel}` as const
  return (
    <details id={faq.id} open={open} className="group scroll-mt-28 border-b">
      <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
        <Heading className="faq-question font-heading text-xl leading-snug font-light transition-colors group-hover:text-primary sm:text-2xl">
          {faq.question}
        </Heading>
        <span
          aria-hidden
          className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full border transition-all duration-500 group-open:rotate-45 group-open:border-primary group-open:bg-primary group-open:text-primary-foreground"
        >
          <Plus className="size-4" />
        </span>
      </summary>
      <div className="max-w-3xl pr-16 pb-8">
        <p className="faq-answer text-base leading-relaxed text-muted-foreground sm:text-lg">{faq.answer}</p>
        {faq.href && (
          <Link
            href={faq.href}
            className="group/link mt-5 inline-flex min-h-11 items-center gap-3 text-xs font-bold tracking-[0.22em] text-primary uppercase"
          >
            Learn more <span className="h-px w-8 bg-current transition-all duration-500 group-hover/link:w-12" aria-hidden />
          </Link>
        )}
      </div>
    </details>
  )
}
