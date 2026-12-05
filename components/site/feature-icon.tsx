import { Droplets, MapPin, Mountain, Sprout, Trees, Users, type LucideIcon } from "lucide-react"

const ICONS: Record<string, LucideIcon> = {
  water: Droplets,
  farm: Sprout,
  forest: Trees,
  terrain: Mountain,
  place: MapPin,
  people: Users,
}

export function FeatureIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = ICONS[name ?? ""] ?? MapPin
  return <Icon className={className} aria-hidden />
}
