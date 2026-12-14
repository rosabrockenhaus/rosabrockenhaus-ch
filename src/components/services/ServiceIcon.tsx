import { Truck, Home, Sparkles, Recycle, PackageCheck, type LucideIcon } from 'lucide-react'

// Shared by server and client components, keyed by the icon chosen in Keystatic.
const icons: Record<string, LucideIcon> = { Truck, Home, Sparkles, Recycle, PackageCheck }

export default function ServiceIcon({ name, size, className }: { name: string; size?: number; className?: string }) {
  const Icon = icons[name] ?? Truck
  return <Icon size={size} className={className} />
}
