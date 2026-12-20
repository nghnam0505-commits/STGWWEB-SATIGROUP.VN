export const VERIFICATION_STATUSES = [
  { value: 'pending_verification', label: 'Chờ xác minh' },
  { value: 'verified', label: 'Đã xác minh' },
  { value: 'rejected', label: 'Từ chối' },
  { value: 'discontinued', label: 'Ngừng sản xuất' },
] as const

export const PUBLISH_STATUSES = [
  { value: 'draft', label: 'Nháp' },
  { value: 'published', label: 'Công khai' },
  { value: 'archived', label: 'Lưu trữ' },
] as const

export const PRICE_DISPLAYS = [
  { value: 'request_quote', label: 'Liên hệ báo giá' },
  { value: 'public', label: 'Giá công khai' },
  { value: 'project', label: 'Giá dự án' },
] as const

export const PRICE_TYPES = [
  { value: 'public', label: 'Giá công khai' },
  { value: 'project', label: 'Giá dự án' },
  { value: 'wholesale', label: 'Giá sỉ / đại lý' },
  { value: 'cost', label: 'Giá vốn (nội bộ)' },
] as const

export const SPEC_DATA_TYPES = [
  { value: 'text', label: 'Văn bản' },
  { value: 'number', label: 'Số' },
  { value: 'boolean', label: 'Có / Không' },
  { value: 'enum', label: 'Chọn 1' },
  { value: 'multi_enum', label: 'Chọn nhiều' },
  { value: 'range', label: 'Khoảng số' },
] as const

export const DOCUMENT_TYPES = [
  { value: 'datasheet', label: 'Datasheet' },
  { value: 'catalogue', label: 'Catalogue' },
  { value: 'manual', label: 'Hướng dẫn sử dụng' },
  { value: 'certificate', label: 'Chứng chỉ / Giấy chứng nhận' },
  { value: 'drawing', label: 'Bản vẽ' },
  { value: 'brochure', label: 'Brochure' },
] as const

export const PAGE_SIZE = 24
