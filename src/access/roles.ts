/**
 * Vai trò quản trị và ma trận phân quyền.
 *
 * Ma trận được định nghĩa trong code (không cấu hình trong CMS) để có thể review,
 * versioning và kiểm thử tự động. Collection `roles` chỉ lưu nhãn/mô tả hiển thị.
 * Xem docs/phase-1/04-database-erd-cms.md mục 6.
 */
export const ROLES = [
  'super_admin',
  'product_manager',
  'technical',
  'sales',
  'marketing',
  'viewer',
] as const

export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super Admin',
  product_manager: 'Product Manager',
  technical: 'Kỹ thuật (Technical)',
  sales: 'Kinh doanh (Sales)',
  marketing: 'Marketing',
  viewer: 'Chỉ xem (Viewer)',
}

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  super_admin: 'Toàn quyền hệ thống, người dùng, phân quyền, nhật ký.',
  product_manager: 'Quản lý sản phẩm, thương hiệu, danh mục, giá công khai.',
  technical: 'Thông số kỹ thuật, tài liệu kỹ thuật, giải pháp, xác minh dữ liệu.',
  sales: 'Yêu cầu báo giá, khách hàng, giá dự án và giá sỉ.',
  marketing: 'Tin tức, trang nội dung, dự án, SEO, redirect.',
  viewer: 'Chỉ xem, không thấy giá vốn, tồn kho và thông tin khách hàng.',
}

/** Thao tác: create, read, update, delete, publish, verify */
export type Action = 'create' | 'read' | 'update' | 'delete' | 'publish' | 'verify'

/** Nhóm tài nguyên dùng trong ma trận (map tới collection ở các phase sau) */
export type Resource =
  | 'products'
  | 'taxonomy' // categories, brands
  | 'spec-definitions'
  | 'documents' // documents, media
  | 'prices'
  | 'cost-prices'
  | 'inventory'
  | 'solutions'
  | 'projects'
  | 'content' // news, pages
  | 'rfq'
  | 'users' // users, roles
  | 'audit-logs'
  | 'seo' // seo-settings, redirects
  | 'site-settings'

type Matrix = Record<Resource, Partial<Record<Role, readonly Action[]>>>

const ALL: readonly Action[] = ['create', 'read', 'update', 'delete', 'publish', 'verify']
const CRUD: readonly Action[] = ['create', 'read', 'update', 'delete']
const CRUDP: readonly Action[] = ['create', 'read', 'update', 'delete', 'publish']
const R: readonly Action[] = ['read']

export const PERMISSIONS: Matrix = {
  products: {
    super_admin: ALL,
    product_manager: CRUDP,
    technical: ['read', 'update', 'verify'],
    sales: R,
    marketing: ['read', 'update'], // chỉ nhóm trường SEO (field-level ở Phase 3)
    viewer: R,
  },
  taxonomy: {
    super_admin: CRUD,
    product_manager: CRUD,
    technical: R,
    sales: R,
    marketing: ['read', 'update'],
    viewer: R,
  },
  'spec-definitions': {
    super_admin: CRUD,
    product_manager: R,
    technical: CRUD,
    sales: R,
    marketing: R,
    viewer: R,
  },
  documents: {
    super_admin: CRUD,
    product_manager: CRUD,
    technical: CRUD,
    sales: R,
    marketing: ['create', 'read', 'update'],
    viewer: R,
  },
  prices: {
    super_admin: CRUD,
    product_manager: ['create', 'read', 'update'],
    sales: CRUD,
  },
  'cost-prices': {
    super_admin: CRUD,
  },
  inventory: {
    super_admin: CRUD,
    product_manager: R,
    sales: R,
  },
  solutions: {
    super_admin: CRUDP,
    product_manager: R,
    technical: ['create', 'read', 'update', 'publish'],
    sales: R,
    marketing: ['read', 'update'],
    viewer: R,
  },
  projects: {
    super_admin: CRUDP,
    product_manager: R,
    technical: ['create', 'read', 'update'],
    sales: R,
    marketing: ['create', 'read', 'update', 'publish'],
    viewer: R,
  },
  content: {
    super_admin: CRUDP,
    product_manager: R,
    technical: ['create', 'read', 'update'],
    sales: R,
    marketing: CRUDP,
    viewer: R,
  },
  rfq: {
    super_admin: CRUD,
    product_manager: R,
    technical: R, // giới hạn bản ghi được phân công ở Phase 5
    sales: ['create', 'read', 'update'],
  },
  users: {
    super_admin: CRUD,
  },
  'audit-logs': {
    super_admin: R,
  },
  seo: {
    super_admin: CRUD,
    marketing: CRUD,
  },
  'site-settings': {
    super_admin: ['read', 'update'],
    marketing: ['read', 'update'],
  },
}

export const isRole = (value: unknown): value is Role =>
  typeof value === 'string' && (ROLES as readonly string[]).includes(value)

/** Hàm thuần: vai trò có được thực hiện thao tác trên tài nguyên không */
export function can(role: Role | null | undefined, resource: Resource, action: Action): boolean {
  if (!role) return false
  return PERMISSIONS[resource][role]?.includes(action) ?? false
}
