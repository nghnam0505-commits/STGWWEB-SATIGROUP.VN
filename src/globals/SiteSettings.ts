import type { GlobalConfig } from 'payload'

import { allow, anyone } from '@/access'

/** Thông tin doanh nghiệp + nội dung trang chủ, Marketing tự sửa được */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Cài đặt website',
  admin: { group: 'Nội dung' },
  access: { read: anyone, update: allow('site-settings', 'update') },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Doanh nghiệp',
          fields: [
            { name: 'legalName', label: 'Tên pháp lý', type: 'text', required: true, defaultValue: 'Công ty Cổ phần Sati Group' },
            { name: 'taxCode', label: 'Mã số thuế', type: 'text', defaultValue: '0318406347' },
            { name: 'address', label: 'Địa chỉ', type: 'text', localized: true, defaultValue: '270 Lý Thường Kiệt, Phường Diên Hồng, TP. Hồ Chí Minh' },
            { name: 'hotline', label: 'Hotline', type: 'text', defaultValue: '0901.800.118' },
            { name: 'email', label: 'Email', type: 'email', defaultValue: 'admin@satigroup.vn' },
            { name: 'workingHours', label: 'Giờ làm việc', type: 'text', localized: true, defaultValue: 'Thứ 2 – Thứ 7, 8:00 – 17:30' },
            { name: 'mapEmbedUrl', label: 'Link nhúng Google Maps (tùy chọn)', type: 'text' },
            { name: 'zaloUrl', label: 'Zalo OA / Zalo (tùy chọn)', type: 'text' },
          ],
        },
        {
          label: 'Trang chủ',
          fields: [
            { name: 'heroEyebrow', label: 'Dòng nhỏ trên tiêu đề', type: 'text', localized: true, defaultValue: 'Technology Today, Sustainable Tomorrow' },
            {
              name: 'heroTitle',
              label: 'Tiêu đề chính',
              type: 'text',
              localized: true,
              defaultValue: 'Tích hợp hệ thống ICT, Data Center, ELV, M&E và nội thất văn phòng',
            },
            {
              name: 'heroSubtitle',
              label: 'Câu định vị',
              type: 'textarea',
              localized: true,
              defaultValue: 'Tư vấn, cung cấp thiết bị chính hãng và thi công hạ tầng công nghệ trọn gói cho doanh nghiệp.',
            },
            { name: 'heroImage', label: 'Ảnh nền hero (tùy chọn)', type: 'upload', relationTo: 'media' },
            {
              name: 'stats',
              label: 'Số liệu nổi bật',
              type: 'array',
              admin: { description: 'Để trống để ẩn khối số liệu.' },
              fields: [
                { type: 'row', fields: [
                  { name: 'value', label: 'Giá trị', type: 'text', required: true },
                  { name: 'label', label: 'Nhãn', type: 'text', required: true, localized: true },
                ] },
              ],
            },
            {
              name: 'processSteps',
              label: 'Quy trình triển khai',
              type: 'array',
              fields: [
                { name: 'title', label: 'Bước', type: 'text', required: true, localized: true },
                { name: 'description', label: 'Mô tả', type: 'textarea', localized: true },
              ],
            },
            {
              name: 'commitments',
              label: 'Cam kết (ESG)',
              type: 'array',
              fields: [
                { name: 'title', label: 'Tiêu đề', type: 'text', required: true, localized: true },
                { name: 'description', label: 'Mô tả', type: 'textarea', localized: true },
              ],
            },
            {
              name: 'clients',
              label: 'Khách hàng tiêu biểu',
              type: 'array',
              admin: { description: 'Logo khách hàng hiện ở trang chủ và trang giới thiệu. Chỉ thêm khách hàng đồng ý nêu tên.' },
              fields: [
                { name: 'name', label: 'Tên khách hàng', type: 'text', required: true },
                { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
                { name: 'website', label: 'Website (tùy chọn)', type: 'text' },
              ],
            },
            {
              name: 'certificates',
              label: 'Chứng nhận / giấy ủy quyền',
              type: 'array',
              admin: { description: 'Chỉ thêm chứng nhận có file thật. Để trống để ẩn.' },
              fields: [
                { name: 'title', label: 'Tên chứng nhận', type: 'text', required: true, localized: true },
                { name: 'issuer', label: 'Đơn vị cấp', type: 'text' },
                { name: 'image', label: 'Ảnh / bản scan', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
