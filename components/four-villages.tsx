import Link from "next/link"
import { toneVar } from "@/lib/site"

type V = { slug: string; order: number; name: string; shortName: string; tone: string }

/*
  The four ancestral villages as the four points of one circle — like the four
  market days that make one Igbo week. Each node links to its village page.
*/
const positions = [
  { x: 200, y: 58 },
  { x: 342, y: 200 },
  { x: 200, y: 342 },
  { x: 58, y: 200 },
]

export function FourVillagesCompass({ villages, totalSubVillages }: { villages: V[]; totalSubVillages: number }) {
  const nodes = villages.slice(0, 4)
  return (
    <figure className="relative mx-auto w-full max-w-[28rem]">
      <svg viewBox="0 0 400 400" className="w-full overflow-visible" role="img" aria-labelledby="compass-title">
        <title id="compass-title">{`Nomeh Unateze at the centre, joined to its ancestral villages: ${nodes.map((v) => v.name).join(", ")}`}</title>
        <g className="spin-slow origin-center">
          <circle cx="200" cy="200" r="142" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="2 8" />
        </g>
        <circle cx="200" cy="200" r="96" fill="none" stroke="currentColor" strokeOpacity="0.12" />
        {nodes.map((v, i) => (
          <line key={v.slug} x1="200" y1="200" x2={positions[i].x} y2={positions[i].y} stroke={toneVar(v.tone)} strokeWidth="1" strokeOpacity="0.8" />
        ))}
        <circle cx="200" cy="200" r="56" fill="var(--uli)" stroke="var(--gold)" strokeWidth="1" />
        <text x="200" y="198" textAnchor="middle" className="fill-nzu font-heading" fontSize="22" fontWeight="300">
          Nomeh
        </text>
        <text x="200" y="217" textAnchor="middle" fill="var(--gold)" fontSize="9" letterSpacing="3.5">
          UNATEZE
        </text>
        {nodes.map((v, i) => (
          <g key={v.slug}>
            <circle cx={positions[i].x} cy={positions[i].y} r="34" fill="var(--card)" stroke={toneVar(v.tone)} strokeWidth="1.5" />
            <text x={positions[i].x} y={positions[i].y + 9} textAnchor="middle" fontSize="26" fontStyle="italic" className="font-heading" fill={toneVar(v.tone)}>
              {v.order}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="sr-only">
        {nodes.length} ancestral villages with {totalSubVillages} sub-villages together form Nomeh Unateze.
      </figcaption>
      <ul className="mt-8 grid grid-cols-2 gap-3">
        {nodes.map((v) => (
          <li key={v.slug}>
            <Link
              href={`/villages/${v.slug}`}
              className="group flex min-h-14 items-center gap-3 rounded-xl border bg-card/60 px-3 py-2 transition-colors hover:border-primary"
            >
              <span
                className="grid size-8 shrink-0 place-items-center rounded-full font-heading text-sm text-white italic dark:text-uli"
                style={{ background: toneVar(v.tone) }}
                aria-hidden
              >
                {v.order}
              </span>
              <span className="text-sm font-medium leading-tight group-hover:text-primary">{v.shortName}</span>
            </Link>
          </li>
        ))}
      </ul>
    </figure>
  )
}
