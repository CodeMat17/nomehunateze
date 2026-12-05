"use client"

import { useCallback, useState } from "react"
import { useMutation, useQuery } from "convex/react"
import { Plus, X } from "lucide-react"
import { api } from "@/convex/_generated/api"
import type { SiteSettings } from "@/convex/lib/validators"
import { Card, Field, Input, LoadingBlock, PageHeader, Textarea } from "@/components/dashboard/kit"
import { ImageField } from "@/components/dashboard/image-field"
import { SaveBar, SeoPreview, useEditorGuards } from "@/components/dashboard/extras"
import { useSave } from "@/components/dashboard/use-save"
import { Button } from "@/components/ui/button"

function ChipList({ label, values, onChange, placeholder }: { label: string; values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [value, setValue] = useState("")
  const add = () => {
    const parts = value
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && !values.includes(s))
    if (parts.length) onChange([...values, ...parts])
    setValue("")
  }
  return (
    <div className="space-y-3">
      <p className="text-[0.8rem] font-medium text-foreground/90">{label}</p>
      {values.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={label}>
          {values.map((s) => (
            <li key={s} className="inline-flex h-8 items-center gap-1 rounded-full border bg-background pr-1 pl-3 text-sm">
              {s}
              <button
                type="button"
                onClick={() => onChange(values.filter((x) => x !== s))}
                className="grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
                aria-label={`Remove ${s}`}
              >
                <X className="size-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Input
          aria-label={`Add to ${label}`}
          value={value}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              add()
            }
          }}
        />
        <Button type="button" variant="outline" size="lg" className="h-11 px-4" onClick={add} disabled={!value.trim()}>
          <Plus /> Add
        </Button>
      </div>
    </div>
  )
}

const SOCIALS: { key: keyof SiteSettings["socials"]; label: string; placeholder: string }[] = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/…" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/…" },
  { key: "x", label: "X (Twitter)", placeholder: "https://x.com/…" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@…" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "https://wa.me/234…" },
]

function SettingsForm({ initial }: { initial: SiteSettings }) {
  const saveSettings = useMutation(api.settings.save)
  const { saving, run } = useSave()
  const [base, setBase] = useState(initial)
  const [d, setD] = useState(initial)
  const dirty = JSON.stringify(d) !== JSON.stringify(base)
  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setD((s) => ({ ...s, [k]: v }))

  const onSave = useCallback(async () => {
    const clean = (s?: string) => s?.trim() || undefined
    const settings: SiteSettings = {
      ...d,
      contactEmail: clean(d.contactEmail),
      announcement: clean(d.announcement),
      socials: Object.fromEntries(Object.entries(d.socials).map(([k, v]) => [k, clean(v)]).filter(([, v]) => v)),
    }
    const ok = await run(() => saveSettings({ settings }), "Settings saved")
    if (ok !== false) {
      setD(settings)
      setBase(settings)
    }
  }, [d, run, saveSettings])

  useEditorGuards(dirty, () => void onSave())

  return (
    <div className="space-y-8 pb-24">
      <PageHeader
        eyebrow="Administration"
        title="Site settings"
        description="Identity, search appearance and contact details used across every page."
        actions={
          <Button size="lg" className="h-10 px-4" disabled={saving || !dirty} onClick={() => void onSave()}>
            {saving ? "Saving…" : "Save & publish"}
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Identity">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Site name">{(id) => <Input id={id} value={d.siteName} onChange={(e) => set("siteName", e.target.value)} required />}</Field>
              <Field label="Region" help="Shown in the header and structured data.">
                {(id) => <Input id={id} value={d.region} onChange={(e) => set("region", e.target.value)} />}
              </Field>
              <Field label="Tagline" className="sm:col-span-2">
                {(id) => <Input id={id} value={d.tagline} onChange={(e) => set("tagline", e.target.value)} />}
              </Field>
              <Field label="Motto">{(id) => <Input id={id} value={d.motto} onChange={(e) => set("motto", e.target.value)} />}</Field>
              <Field label="Motto meaning">{(id) => <Input id={id} value={d.mottoMeaning} onChange={(e) => set("mottoMeaning", e.target.value)} />}</Field>
            </div>
          </Card>

          <Card title="Search & sharing" description="The default title, description and image used by Google and social networks.">
            <div className="space-y-5">
              <Field label="Default description" counter={{ value: d.description.length, ideal: [120, 160] }}>
                {(id) => <Textarea id={id} rows={3} value={d.description} onChange={(e) => set("description", e.target.value)} />}
              </Field>
              <ChipList label="Keywords" values={d.keywords} onChange={(v) => set("keywords", v)} placeholder="Add keywords, comma separated" />
              <SeoPreview title={`${d.siteName} — ${d.tagline}`} description={d.description} path="/" />
              <ImageField
                label="Default sharing image"
                optional
                help="1200 × 630 works best. Without one, a branded card is generated automatically."
                value={d.ogImage}
                onChange={(img) => set("ogImage", img)}
              />
            </div>
          </Card>

          <Card title="Neighbours" description="Communities bordering the land, used in page copy wherever {neighbours} appears.">
            <ChipList label="Neighbouring communities" values={d.neighbours} onChange={(v) => set("neighbours", v)} placeholder="Add a community" />
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card title="Announcement" description="A slim bar above the header. Leave empty to hide it.">
            <Field label="Announcement text">
              {(id) => <Textarea id={id} rows={2} value={d.announcement ?? ""} onChange={(e) => set("announcement", e.target.value)} />}
            </Field>
          </Card>
          <Card title="Contact & social">
            <div className="space-y-4">
              <Field label="Contact email">
                {(id) => <Input id={id} type="email" value={d.contactEmail ?? ""} onChange={(e) => set("contactEmail", e.target.value)} />}
              </Field>
              {SOCIALS.map((s) => (
                <Field key={s.key} label={s.label}>
                  {(id) => (
                    <Input
                      id={id}
                      type="url"
                      placeholder={s.placeholder}
                      value={d.socials[s.key] ?? ""}
                      onChange={(e) => set("socials", { ...d.socials, [s.key]: e.target.value })}
                    />
                  )}
                </Field>
              ))}
            </div>
          </Card>
          <Card title="Footer">
            <Field label="Footer note">{(id) => <Textarea id={id} rows={3} value={d.footerNote} onChange={(e) => set("footerNote", e.target.value)} />}</Field>
          </Card>
        </div>
      </div>

      <SaveBar dirty={dirty} saving={saving} onSave={() => void onSave()} onDiscard={() => setD(base)} />
    </div>
  )
}

export default function SettingsPage() {
  const viewer = useQuery(api.auth.viewer)
  const settings = useQuery(api.settings.get)
  if (viewer && viewer.role !== "admin") return <p className="text-sm text-muted-foreground">Only admins can change site settings.</p>
  if (!settings) return <LoadingBlock />
  return <SettingsForm initial={settings} />
}
