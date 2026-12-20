/** Thông tin doanh nghiệp. Sẽ chuyển sang global `site-settings` có thể sửa trong CMS ở Phase 4. */
export const SITE = {
  name: 'SatiGroup',
  legalName: 'Công ty Cổ phần Sati Group',
  taxCode: '0318406347',
  address: '270 Lý Thường Kiệt, Phường Diên Hồng, TP. Hồ Chí Minh',
  hotline: '0901.800.118',
  hotlineHref: 'tel:0901800118',
  email: 'admin@satigroup.vn',
  url: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
} as const

export const MAIN_NAV = [
  { label: 'Giới thiệu', href: '/gioi-thieu' },
  { label: 'Giải pháp', href: '/giai-phap' },
  { label: 'Sản phẩm', href: '/san-pham' },
  { label: 'Thương hiệu', href: '/thuong-hieu' },
  { label: 'Dự án', href: '/du-an' },
  { label: 'Tài liệu', href: '/tai-lieu' },
  { label: 'Tin tức', href: '/tin-tuc' },
  { label: 'Liên hệ', href: '/lien-he' },
] as const

export const PRODUCT_GROUPS = [
  'Network & Wi-Fi',
  'Server & Storage',
  'Data Center, Rack & PDU',
  'UPS & Power Backup',
  'CCTV & Video Surveillance',
  'Access Control & Time Attendance',
  'Fire Alarm, PA/VA & BMS',
  'Video Conference & AV',
  'M&E & Electrical Equipment',
  'Network Cable, Fiber & Accessories',
  'Office Interior & Furniture',
  'Computer, Printer & Office Equipment',
] as const

export const SOLUTION_GROUPS = [
  'ICT Infrastructure',
  'Data Center',
  'Network & Wi-Fi',
  'CCTV & Security',
  'Access Control',
  'Fire Alarm',
  'PA/VA',
  'BMS',
  'M&E',
  'Office Interior',
  'Smart Office',
  'Video Conference',
] as const
