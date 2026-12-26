/**
 * Chuẩn hoá thông số tra cứu từ trang hãng (chuỗi tự do) về đúng kiểu của định nghĩa thông số.
 * Không đoán: giá trị không khớp được kiểu / danh sách cho phép thì bỏ qua.
 */
import type { SpecDefinition } from '@/payload-types'

import { parseSpecCell } from './excel'

type Def = Pick<SpecDefinition, 'key' | 'dataType' | 'options'>

const firstNumber = (s: string): string | null => {
  const m = s.replace(/(\d),(\d{3})\b/g, '$1$2').match(/-?\d+(?:[.,]\d+)?/)
  return m ? m[0].replace(',', '.') : null
}

/** Ánh xạ cách viết phổ biến sang giá trị cho phép */
const ALIASES: Record<string, [RegExp, string][]> = {
  layer: [
    [/\bL3\b|layer\s*3|lite\s*l3/i, 'L3'],
    [/L2\+|layer\s*2\+/i, 'L2+'],
    [/\bL2\b|layer\s*2/i, 'L2'],
  ],
  management: [
    [/cloud/i, 'Cloud'],
    [/unmanaged/i, 'Unmanaged'],
    [/smart|web.?managed/i, 'Smart'],
    [/managed/i, 'Managed'],
  ],
  wifi_standard: [
    [/wi-?fi\s*7|802\.11be/i, 'Wi-Fi 7'],
    [/wi-?fi\s*6e/i, 'Wi-Fi 6E'],
    [/wi-?fi\s*6|802\.11ax/i, 'Wi-Fi 6'],
    [/wi-?fi\s*5|802\.11ac/i, 'Wi-Fi 5'],
  ],
  form_factor: [
    [/rack\s*\/\s*tower|tower\s*\/\s*rack|convertible/i, 'Rack/Tower'],
    [/\b4U\b/i, '4U'],
    [/\b2U\b/i, '2U'],
    [/\b1U\b/i, '1U'],
    [/tower/i, 'Tower'],
    [/desktop|mini|micro/i, 'Desktop'],
  ],
  topology: [
    [/online|double.?conversion/i, 'Online double-conversion'],
    [/line.?interactive/i, 'Line-interactive'],
    [/off.?line|standby/i, 'Offline'],
  ],
  camera_form: [
    [/ptz|speed\s*dome/i, 'PTZ'],
    [/fisheye/i, 'Fisheye'],
    [/turret|eyeball/i, 'Turret'],
    [/bullet/i, 'Bullet'],
    [/dome/i, 'Dome'],
  ],
  pdu_type: [
    [/switched/i, 'Switched'],
    [/metered/i, 'Metered'],
    [/monitored/i, 'Monitored'],
    [/basic/i, 'Basic'],
  ],
  system_type: [
    [/aspirat|vesda/i, 'Hút khói (aspirating)'],
    [/address/i, 'Địa chỉ (addressable)'],
    [/convention/i, 'Thường (conventional)'],
  ],
  print_technology: [
    [/laser/i, 'Laser'],
    [/ink/i, 'Phun mực (ink tank)'],
    [/thermal/i, 'In nhiệt'],
  ],
  number_of_poles: [
    [/1P\+N/i, '1P+N'],
    [/\b4P\b/i, '4P'],
    [/\b3P\b/i, '3P'],
    [/\b2P\b/i, '2P'],
    [/\b1P\b/i, '1P'],
  ],
  protection_curve: [
    [/\bD\b/, 'D'],
    [/\bC\b/, 'C'],
    [/\bB\b/, 'B'],
  ],
  mounting_type: [
    [/din/i, 'DIN rail'],
    [/withdraw/i, 'Kéo ra (withdrawable)'],
    [/plug/i, 'Plug-in'],
    [/fixed/i, 'Cố định'],
  ],
  jacket: [
    [/lszh|lsoh|low smoke/i, 'LSZH'],
    [/pvc|cm\b|cmr/i, 'PVC'],
  ],
  shielding: [
    [/s\/ftp/i, 'S/FTP'],
    [/u\/ftp/i, 'U/FTP'],
    [/f\/utp/i, 'F/UTP'],
    [/u\/utp|\butp\b/i, 'U/UTP'],
  ],
  cable_category: [
    [/cat\s*6a/i, 'Cat6A'],
    [/cat\s*6/i, 'Cat6'],
    [/cat\s*5e/i, 'Cat5e'],
    [/\bOS2\b/i, 'OS2'],
    [/\bOM4\b/i, 'OM4'],
    [/\bOM3\b/i, 'OM3'],
  ],
}

/** Giá trị nhiều lựa chọn: lấy mọi giá trị cho phép xuất hiện trong chuỗi */
const MULTI_ALIASES: Record<string, [RegExp, string][]> = {
  port_speed: [
    [/100\s*G(?!b?ps?\s*\/)/i, '100G'],
    [/\b40\s*G/i, '40G'],
    [/\b25\s*G/i, '25G'],
    [/\b10\s*G(?!\/)|10\s*Gb|SFP\+/i, '10G'],
    [/2\.5\s*G/i, '2.5G'],
    [/(?<![.\d])1\s*G(?:bE|bps|E)?\b|1000|gigabit|\bGE\b/i, '1G'],
  ],
  poe_standard: [
    [/802\.3bt|PoE\+\+|class\s*[5-8]/i, '802.3bt'],
    [/802\.3at|PoE\+|class\s*4/i, '802.3at'],
    [/802\.3af/i, '802.3af'],
  ],
  protection_rating: [
    [/IP66/i, 'IP66'],
    [/IP67/i, 'IP67'],
    [/IK10/i, 'IK10'],
  ],
  connectivity: [
    [/usb/i, 'USB'],
    [/hdmi/i, 'HDMI'],
    [/wi-?fi|wireless|802\.11/i, 'Wi-Fi'],
    [/bluetooth/i, 'Bluetooth'],
    [/lan|ethernet|rj-?45/i, 'LAN'],
  ],
  platform_certification: [
    [/teams/i, 'Microsoft Teams'],
    [/zoom/i, 'Zoom'],
    [/google|meet/i, 'Google Meet'],
  ],
  authentication_methods: [
    [/card|thẻ|rfid|mifare|em\b|iclass|seos|prox/i, 'Thẻ'],
    [/finger|vân tay/i, 'Vân tay'],
    [/face|khuôn mặt/i, 'Khuôn mặt'],
    [/pin|password|keypad/i, 'PIN'],
    [/\bqr\b/i, 'QR'],
    [/mobile|bluetooth|nfc/i, 'Mobile'],
  ],
  interface: [
    [/wiegand/i, 'Wiegand'],
    [/osdp/i, 'OSDP'],
    [/rs-?485/i, 'RS-485'],
    [/tcp|ethernet|rj-?45|ip\b/i, 'TCP/IP'],
  ],
  certification: [
    [/en\s*54/i, 'EN54'],
    [/\bUL\b/i, 'UL'],
    [/\bFM\b/i, 'FM'],
    [/vds/i, 'VdS'],
  ],
}

export type SpecValueRow = { valueText?: string | null; valueNumber?: number | null; valueBool?: boolean | null; valueOptions?: string[] | null }

/** Trả về giá trị đã chuẩn hoá cho 1 định nghĩa thông số, hoặc null nếu không chắc chắn */
export function normalizeSpecValue(def: Def, raw: string): SpecValueRow | null {
  const s = String(raw ?? '').trim()
  if (!s || s.length > 300) return null
  const allowed = (def.options ?? []).map((o) => o.value)
  let input: string | null = s
  switch (def.dataType) {
    case 'number':
      input = firstNumber(s)
      break
    case 'boolean':
      input = /^(yes|có|true|supported|built-in)/i.test(s) ? 'yes' : /^(no|không|false|none)/i.test(s) ? 'no' : null
      break
    case 'enum': {
      if (!allowed.includes(s)) {
        const hit = (ALIASES[def.key] ?? []).find(([re]) => re.test(s))
        input = hit && allowed.includes(hit[1]) ? hit[1] : null
      }
      break
    }
    case 'multi_enum': {
      const direct = s.split(/\s*[;,]\s*/).filter((v) => allowed.includes(v))
      const found = new Set(direct)
      for (const [re, v] of MULTI_ALIASES[def.key] ?? []) if (re.test(s) && allowed.includes(v)) found.add(v)
      input = found.size ? allowed.filter((v) => found.has(v)).join(', ') : null
      break
    }
    case 'range':
      input = null // dữ liệu tra cứu không đủ tin cậy cho khoảng số
      break
  }
  if (input == null) return null
  const r = parseSpecCell(def, input)
  return r.value ? (r.value as SpecValueRow) : null
}

/** Ảnh hợp lệ để tải: chỉ http(s), định dạng ảnh, không quá lớn */
export const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024

// Bìa datasheet, logo, banner không phải ảnh sản phẩm ("icon" phải là từ riêng, không khớp "silicon", "semiconductor")
const NOT_PRODUCT = /cover-datasheet|logo|banner|favicon|(?<![a-z])icons?(?![a-z])|sprite|placeholder/i

export const isProductImageUrl = (u: string): boolean => isSafeImageUrl(u) && !NOT_PRODUCT.test(u)

export function isSafeImageUrl(u: string): boolean {
  try {
    const url = new URL(u)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false
    const h = url.hostname
    // chặn địa chỉ nội bộ
    if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || h.endsWith('.local') || h.endsWith('.internal')) return false
    return true
  } catch {
    return false
  }
}
