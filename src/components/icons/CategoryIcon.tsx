import {
  Armchair,
  BatteryCharging,
  Building2,
  Cable,
  Cctv,
  Fingerprint,
  HardDrive,
  Lightbulb,
  type LucideIcon,
  Megaphone,
  Monitor,
  Network,
  Package,
  Presentation,
  RadioTower,
  Server,
  ServerCog,
  Siren,
  Wifi,
  Zap,
} from 'lucide-react'
import React from 'react'

import { cn } from '@/lib/cn'

/** Icon theo mã nhóm sản phẩm (Categories.code) */
const BY_CODE: Record<string, LucideIcon> = {
  NET: Wifi,
  SRV: Server,
  STO: HardDrive,
  DCR: ServerCog,
  UPS: BatteryCharging,
  CAM: Cctv,
  ACS: Fingerprint,
  FIR: Siren,
  AVC: Presentation,
  MNE: Zap,
  CAB: Cable,
  INT: Armchair,
  OFF: Monitor,
}

/** Icon theo slug giải pháp */
const BY_SOLUTION: Record<string, LucideIcon> = {
  'ict-infrastructure': Network,
  'data-center': ServerCog,
  'network-wifi': Wifi,
  'vien-thong': RadioTower,
  'cctv-security': Cctv,
  'access-control': Fingerprint,
  'fire-alarm': Siren,
  'pa-va': Megaphone,
  bms: Building2,
  me: Zap,
  'office-interior': Armchair,
  'smart-office': Lightbulb,
  'video-conference': Presentation,
}

export const categoryIconOf = (code?: string | null): LucideIcon => (code && BY_CODE[code.toUpperCase()]) || Package
export const solutionIconOf = (slug?: string | null): LucideIcon => (slug && BY_SOLUTION[slug]) || Package

type Props = { className?: string; size?: 'sm' | 'md' | 'lg' }
const box = { sm: 'size-9 [&>svg]:size-5', md: 'size-11 [&>svg]:size-6', lg: 'size-14 [&>svg]:size-7' }

/** Ô icon tròn góc màu cam nhạt, dùng ở danh mục / giải pháp */
export function IconTile({ icon: Icon, className, size = 'md' }: Props & { icon: LucideIcon }) {
  return (
    <span aria-hidden className={cn('inline-flex shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100', box[size], className)}>
      <Icon strokeWidth={1.75} />
    </span>
  )
}

export function CategoryIcon({ code, ...p }: Props & { code?: string | null }) {
  return <IconTile icon={categoryIconOf(code)} {...p} />
}

export function SolutionIcon({ slug, ...p }: Props & { slug?: string | null }) {
  return <IconTile icon={solutionIconOf(slug)} {...p} />
}
