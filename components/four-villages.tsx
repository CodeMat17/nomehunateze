import Link from "next/link"
import type { CSSProperties } from "react"
import { toneVar } from "@/lib/site"

type V = { slug: string; order: number; name: string; shortName: string; tone: string }

/*
  The four ancestral villages as four pedestals standing on one round ground —
  like the four market days that make one Igbo week — with Nomeh Unateze as the
  taller drum at the centre. Pure CSS 3D (perspective + preserve-3d), seen
  from a fixed angle (--spin); every label counter-rotates so it faces the
  reader. See `.v3d` in globals.css. A hovered pedestal lifts slightly.
*/

const RADIUS = 35 // cqw, ground-plane distance from the centre to each village
const NODE_LAYERS = 24
const CENTRE_LAYERS = 36
const STEP = 0.4 // cqw between stacked discs

/** A cylinder built from stacked discs, darker at the base, lit on top. */
function Drum({ color, layers, size, top }: { color: string; layers: number; size: number; top: CSSProperties }) {
  return (
    <>
      {Array.from({ length: layers }, (_, k) => {
        const isTop = k === layers - 1
        const shade = Math.round(48 + (k / (layers - 1)) * 34)
        return (
          <span
            key={k}
            className="v3d-disc"
            style={{
              width: `${size}cqw`,
              height: `${size}cqw`,
              transform: `translate(-50%, -50%) translateZ(${(k * STEP).toFixed(2)}cqw)`,
              ...(isTop ? top : { background: `color-mix(in oklch, ${color} ${shade}%, black)` }),
            }}
          />
        )
      })}
    </>
  )
}

export function FourVillagesCompass({ villages, totalSubVillages }: { villages: V[]; totalSubVillages: number }) {
  const nodes = villages.slice(0, 4)
  const nodeTopZ = NODE_LAYERS * STEP
  const centreTopZ = CENTRE_LAYERS * STEP

  return (
    <figure className="relative mx-auto w-full max-w-[30rem]">
      <div className="v3d" role="img" aria-label={`Nomeh Unateze at the centre, joined to its ancestral villages: ${nodes.map((v) => v.name).join(", ")}`}>
        <div className="v3d-stage" aria-hidden>
          {/* Ground */}
          <span className="v3d-ground" />
          <span className="v3d-ring v3d-ring-outer" />
          <span className="v3d-ring v3d-ring-inner" />

          {/* Paths from the centre to each village */}
          {nodes.map((v, i) => (
            <span
              key={`path-${v.slug}`}
              className="v3d-path"
              style={{ "--tone": toneVar(v.tone), width: `${RADIUS}cqw`, transform: `translateZ(1px) rotate(${i * 90 - 90}deg)`, animationDelay: `${i * -0.9}s` } as CSSProperties}
            />
          ))}

          {/* The four villages */}
          {nodes.map((v, i) => {
            const a = ((i * 90 - 90) * Math.PI) / 180
            const x = (50 + RADIUS * Math.cos(a)).toFixed(3)
            const y = (50 + RADIUS * Math.sin(a)).toFixed(3)
            const tone = toneVar(v.tone)
            return (
              <Link
                key={v.slug}
                href={`/villages/${v.slug}`}
                tabIndex={-1}
                className="v3d-node"
                style={{ left: `${x}cqw`, top: `${y}cqw`, "--tone": tone } as CSSProperties}
              >
                <span className="v3d-shadow" style={{ width: "22cqw", height: "22cqw" }} />
                <span className="v3d-lift">
                  <Drum
                    color={tone}
                    layers={NODE_LAYERS}
                    size={13}
                    top={{
                      background: `radial-gradient(circle at 35% 30%, color-mix(in oklch, ${tone} 55%, white), ${tone} 70%)`,
                      boxShadow: `inset 0 0 0 0.35cqw color-mix(in oklch, ${tone} 60%, white)`,
                    }}
                  />
                  <span className="v3d-billboard" style={{ "--z": `${nodeTopZ + 1.2}cqw` } as CSSProperties}>
                    <span className="v3d-label">
                      <span className="v3d-num font-heading">{v.order}</span>
                      <span className="v3d-name">{v.shortName}</span>
                    </span>
                  </span>
                </span>
              </Link>
            )
          })}

          {/* Nomeh Unateze at the centre */}
          <span className="v3d-node v3d-centre" style={{ left: "50cqw", top: "50cqw" }}>
            <span className="v3d-shadow" style={{ width: "38cqw", height: "38cqw" }} />
            <span className="v3d-halo" />
            <Drum
              color="var(--uli)"
              layers={CENTRE_LAYERS}
              size={23}
              top={{
                background: "radial-gradient(circle at 38% 30%, oklch(0.3 0.02 62), var(--uli) 70%)",
                boxShadow: "inset 0 0 0 0.45cqw var(--gold), inset 0 0 0 1.6cqw var(--uli), inset 0 0 0 1.75cqw oklch(0.82 0.11 78 / 45%)",
              }}
            />
            <span className="v3d-flat" style={{ "--z": `${centreTopZ - STEP + 0.1}cqw` } as CSSProperties}>
              <span className="v3d-title">
                <span className="font-heading">Nomeh</span>
                <span className="v3d-sub">Unateze</span>
              </span>
            </span>
          </span>
        </div>
      </div>
      <figcaption className="sr-only">
        {nodes.length} ancestral villages with {totalSubVillages} sub-villages together form Nomeh Unateze.
      </figcaption>
      <ul className="mt-6 grid grid-cols-2 gap-3">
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
