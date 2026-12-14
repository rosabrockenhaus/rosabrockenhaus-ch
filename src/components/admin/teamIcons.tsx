import { createElement, type ComponentType } from 'react'
import {
  Link2,
  Pencil,
  Globe,
  QrCode,
  ChartColumn,
  Search,
  MapPin,
  Star,
  Mail,
  CalendarDays,
  Megaphone,
  Image as ImageIcon,
  Clock,
  FileText,
  Phone,
  CircleHelp,
} from 'lucide-react'
import { InstagramIcon, FacebookIcon } from '@/components/ui/SocialIcons'
import type { TeamIcon } from '@/lib/teamPages'

type IconComponent = ComponentType<{ size?: number; className?: string }>

// The icons editors can choose in Keystatic (Team-Seite → Symbol), see TEAM_ICON_OPTIONS.
export const TEAM_ICONS: Record<TeamIcon, IconComponent> = {
  link: Link2,
  pencil: Pencil,
  globe: Globe,
  qr: QrCode,
  chart: ChartColumn,
  search: Search,
  map: MapPin,
  star: Star,
  mail: Mail,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  calendar: CalendarDays,
  megaphone: Megaphone,
  image: ImageIcon,
  clock: Clock,
  file: FileText,
  phone: Phone,
  help: CircleHelp,
}

/** Renders the icon chosen in Keystatic (or in a guide's frontmatter) by its name; unknown → link icon. */
export function TeamIconView({ name, size, className }: { name: string; size?: number; className?: string }) {
  return createElement(TEAM_ICONS[name as TeamIcon] ?? Link2, { size, className })
}
