import { APIError, type Access, type CollectionConfig, type Where } from 'payload'

import { allow, roleOf } from '@/access'
import { can } from '@/access/roles'
import { PRICE_DISPLAYS, PUBLISH_STATUSES, VERIFICATION_STATUSES } from '@/lib/catalog/constants'
import { normalizeModel, slugify } from '@/lib/catalog/normalize'
import { searchPublicProducts } from '@/lib/catalog/search'
import { setSystemFields, systemFields } from '@/hooks/systemFields'

import { bulkPublishEndpoint, bulkVerifyEndpoint, productImportEndpoints } from './importEndpoints'
import { seoGroup } from './seoFields'
import { buildProductSeoDescription, buildProductSeoTitle } from '@/lib/catalog/seo'

/** Điều kiện để một sản phẩm hiển thị công khai */
export const PUBLIC_PRODUCT_WHERE: Where = {
  and: [{ publishStatus: { equals: 'published' } }, { verificationStatus: { equals: 'verified' } }],
}

/** Khách chỉ thấy sản phẩm vừa công khai vừa đã xác minh (tiêu chí nghiệm thu #18) */
const readProducts: Access = ({ req }) => {
  if (can(roleOf(req), 'products', 'read')) return true
  return PUBLIC_PRODUCT_WHERE
}

const relId = (v: unknown): string | null => {
  if (!v) return null
  if (typeof v === 'object' && 'id' in (v as Record<string, unknown>)) return String((v as { id: unknown }).id)
  return String(v)
}

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Sản phẩm', plural: 'Sản phẩm' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['productCode', 'name', 'brand', 'primaryCategory', 'verificationStatus', 'publishStatus'],
    listSearchableFields: ['manufacturerModel', 'productCode', 'modelNormalized'],
    group: 'Catalog',
    pagination: { defaultLimit: 50 },
    components: { beforeListTable: ['@/components/admin/BulkPublish#BulkPublish'] },
  },
  access: {
    read: readProducts,
    create: allow('products', 'create'),
    update: allow('products', 'update'),
    delete: allow('products', 'delete'),
  },
  endpoints: [
    {
      // GET /api/products/suggest?q=es226 → gợi ý nhanh (autocomplete), chỉ sản phẩm công khai
      path: '/suggest',
      method: 'get',
      handler: async (req) => {
        const q = typeof req.query?.q === 'string' ? req.query.q : ''
        const hits = q.length > 100 ? [] : await searchPublicProducts(req.payload, q, { limit: 8 })
        return Response.json(
          { results: hits.map(({ slug, name, manufacturerModel, brandName, productCode }) => ({ slug, name, manufacturerModel, brandName, productCode })) },
          { headers: { 'Cache-Control': 'public, max-age=60' } },
        )
      },
    },
    ...productImportEndpoints,
    bulkPublishEndpoint,
    bulkVerifyEndpoint,
  ],
  // Chống trùng: một hãng không thể có 2 sản phẩm cùng model (sau chuẩn hóa)
  indexes: [{ fields: ['brand', 'modelNormalized'], unique: true }],
  hooks: {
    beforeValidate: [
      async ({ data, req, originalDoc }) => {
        if (!data) return data
        const model = data.manufacturerModel ?? originalDoc?.manufacturerModel
        if (model) data.modelNormalized = normalizeModel(model)
        const brandId = relId(data.brand ?? originalDoc?.brand)
        if ((!data.name || !data.slug) && brandId && model) {
          const brand = await req.payload.findByID({ collection: 'brands', id: brandId, depth: 0, req }).catch(() => null)
          const brandName = brand?.name ?? ''
          if (!data.name && !originalDoc?.name) data.name = `${brandName} ${model}`.trim()
          if (!data.slug && !originalDoc?.slug) data.slug = slugify(`${brandName} ${model}`)
        }

        // SEO mặc định: điền meta title/description/ảnh OG khi còn trống
        const seo = { ...(originalDoc?.seo ?? {}), ...(data.seo ?? {}) } as { title?: string | null; description?: string | null; ogImage?: unknown }
        const name = (data.name ?? originalDoc?.name) as string | undefined
        if (name && (!seo.title || !seo.description || !seo.ogImage)) {
          const catId = relId(data.primaryCategory ?? originalDoc?.primaryCategory)
          const [brandDoc, catDoc] = await Promise.all([
            brandId ? req.payload.findByID({ collection: 'brands', id: brandId, depth: 0, req }).catch(() => null) : null,
            catId ? req.payload.findByID({ collection: 'categories', id: catId, depth: 0, req }).catch(() => null) : null,
          ])
          const input = {
            name,
            model,
            brand: brandDoc?.name,
            category: catDoc?.name,
            shortDescription: (data.shortDescription ?? originalDoc?.shortDescription) as string | null | undefined,
          }
          if (!seo.title) seo.title = buildProductSeoTitle(input)
          if (!seo.description) seo.description = buildProductSeoDescription(input)
          if (!seo.ogImage) {
            const gallery = (data.gallery ?? originalDoc?.gallery ?? []) as { image?: unknown; isMain?: boolean | null }[]
            const main = gallery.find((g) => g.isMain) ?? gallery[0]
            const img = relId(main?.image)
            if (img) seo.ogImage = img
          }
          data.seo = { ...seo, ogImage: relId(seo.ogImage) }
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, req, originalDoc, operation }) => {
        const role = roleOf(req)
        const prevVerification = originalDoc?.verificationStatus
        const nextVerification = data.verificationStatus ?? prevVerification ?? 'pending_verification'
        const nextPublish = data.publishStatus ?? originalDoc?.publishStatus ?? 'draft'

        // Chỉ vai trò có quyền "verify" mới đổi trạng thái xác minh (bỏ qua khi chạy script hệ thống)
        if (req.user && nextVerification !== (prevVerification ?? 'pending_verification') && !can(role, 'products', 'verify')) {
          throw new APIError('Bạn không có quyền thay đổi trạng thái xác minh.', 403, undefined, true)
        }
        if (nextVerification === 'verified' && prevVerification !== 'verified') {
          data.verifiedAt = new Date().toISOString()
          if (req.user) data.verifiedBy = req.user.id
        }
        // Chặn công khai sản phẩm chưa xác minh
        if (nextPublish === 'published' && nextVerification !== 'verified') {
          throw new APIError(
            'Không thể công khai sản phẩm chưa được xác minh (verification_status phải là "Đã xác minh").',
            400,
            undefined,
            true,
          )
        }
        if (req.user && nextPublish === 'published' && originalDoc?.publishStatus !== 'published' && !can(role, 'products', 'publish')) {
          throw new APIError('Bạn không có quyền công khai sản phẩm.', 403, undefined, true)
        }

        // Sinh mã sản phẩm nội bộ SATI-{NHÓM}-{0000}
        if (operation === 'create' && !data.productCode) {
          const categoryId = relId(data.primaryCategory)
          const category = categoryId
            ? await req.payload.findByID({ collection: 'categories', id: categoryId, depth: 0, req }).catch(() => null)
            : null
          const prefix = `SATI-${category?.code || 'GEN'}-`
          const last = await req.payload.find({
            collection: 'products',
            where: { productCode: { like: prefix } },
            sort: '-productCode',
            limit: 1,
            depth: 0,
            overrideAccess: true,
            req,
          })
          const lastNum = Number(last.docs[0]?.productCode?.slice(prefix.length) ?? 0) || 0
          data.productCode = `${prefix}${String(lastNum + 1).padStart(4, '0')}`
        }

        // Danh mục chính luôn nằm trong danh sách danh mục
        const primary = relId(data.primaryCategory ?? originalDoc?.primaryCategory)
        if (primary) {
          const cats = ((data.categories ?? originalDoc?.categories ?? []) as unknown[]).map(relId).filter(Boolean) as string[]
          if (!cats.includes(primary)) data.categories = [primary, ...cats]
        }
        return data
      },
      setSystemFields,
    ],
    // Xóa sản phẩm → xóa biến thể (kèm giá, tồn kho) và gỡ khỏi danh sách "liên quan" của sản phẩm khác
    beforeDelete: [
      async ({ id, req }) => {
        await req.payload.delete({ collection: 'product-variants', where: { product: { equals: id } }, overrideAccess: true, req })
        const referencing = await req.payload.find({
          collection: 'products',
          where: { 'related.product': { equals: id } },
          pagination: false,
          depth: 0,
          overrideAccess: true,
          select: { related: true },
          req,
        })
        for (const p of referencing.docs) {
          await req.payload.update({
            collection: 'products',
            id: p.id,
            overrideAccess: true,
            req,
            data: { related: (p.related ?? []).filter((r) => relId(r.product) !== String(id)) },
          })
        }
      },
    ],
    afterChange: [
      // Mỗi sản phẩm có sẵn 1 biến thể mặc định để gắn giá, P/N, tồn kho
      async ({ doc, operation, req }) => {
        if (operation !== 'create') return doc
        await req.payload.create({
          collection: 'product-variants',
          overrideAccess: true,
          req,
          data: {
            product: doc.id,
            variantName: 'Mặc định',
            internalSku: doc.productCode,
            isDefault: true,
            verificationStatus: 'pending_verification',
            lifecycle: 'active',
          },
        })
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Thông tin chung',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'brand', label: 'Thương hiệu', type: 'relationship', relationTo: 'brands', required: true, index: true },
                {
                  name: 'manufacturerModel',
                  label: 'Model của hãng',
                  type: 'text',
                  required: true,
                  admin: { description: 'Giữ nguyên chuỗi model gốc. Không tự thêm hậu tố.' },
                },
              ],
            },
            { name: 'name', label: 'Tên sản phẩm', type: 'text', required: true, localized: true },
            {
              type: 'row',
              fields: [
                { name: 'primaryCategory', label: 'Danh mục chính', type: 'relationship', relationTo: 'categories', required: true, index: true },
                { name: 'categories', label: 'Tất cả danh mục', type: 'relationship', relationTo: 'categories', hasMany: true },
              ],
            },
            {
              name: 'modelKind',
              label: 'Loại mã',
              type: 'select',
              defaultValue: 'model',
              options: [
                { value: 'model', label: 'Model cụ thể' },
                { value: 'family_or_series', label: 'Dòng / series (cần chọn mã đặt hàng)' },
              ],
            },
            { name: 'shortDescription', label: 'Mô tả ngắn', type: 'textarea', localized: true },
            { name: 'fullDescription', label: 'Mô tả chi tiết', type: 'richText', localized: true },
            { name: 'applications', label: 'Ứng dụng', type: 'richText', localized: true },
            { name: 'warranty', label: 'Bảo hành (chỉ khi đã xác minh)', type: 'text', localized: true },
          ],
        },
        {
          label: 'Thông số kỹ thuật',
          fields: [
            {
              name: 'specifications',
              label: 'Thông số',
              type: 'array',
              admin: { description: 'Chỉ dòng được đánh dấu "Đã xác minh" mới hiển thị trên website.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'definition', label: 'Thông số', type: 'relationship', relationTo: 'spec-definitions', required: true },
                    { name: 'variant', label: 'Chỉ áp dụng cho biến thể', type: 'relationship', relationTo: 'product-variants' },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'valueText', label: 'Giá trị (chữ)', type: 'text', localized: true },
                    { name: 'valueNumber', label: 'Giá trị số', type: 'number' },
                    { name: 'valueNumberMax', label: 'Đến (khoảng)', type: 'number' },
                    { name: 'valueBool', label: 'Có/Không', type: 'checkbox' },
                  ],
                },
                { name: 'valueOptions', label: 'Lựa chọn', type: 'text', hasMany: true },
                {
                  type: 'row',
                  fields: [
                    { name: 'sourceUrl', label: 'Nguồn xác minh', type: 'text' },
                    { name: 'verified', label: 'Đã xác minh', type: 'checkbox', defaultValue: false },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Hình ảnh & tài liệu',
          fields: [
            {
              name: 'gallery',
              label: 'Hình ảnh',
              type: 'array',
              admin: { description: 'Chỉ dùng ảnh đúng model. Ảnh đầu tiên (hoặc ảnh đánh dấu chính) là ảnh chính.' },
              fields: [
                { name: 'image', label: 'Ảnh', type: 'upload', relationTo: 'media', required: true },
                { name: 'isMain', label: 'Ảnh chính', type: 'checkbox', defaultValue: false },
              ],
            },
            { name: 'documents', label: 'Tài liệu', type: 'relationship', relationTo: 'documents', hasMany: true },
          ],
        },
        {
          label: 'Liên quan',
          fields: [
            {
              name: 'related',
              label: 'Sản phẩm liên quan',
              type: 'array',
              fields: [
                { name: 'product', label: 'Sản phẩm', type: 'relationship', relationTo: 'products', required: true },
                {
                  name: 'relationType',
                  label: 'Quan hệ',
                  type: 'select',
                  defaultValue: 'related',
                  options: [
                    { value: 'related', label: 'Liên quan' },
                    { value: 'accessory', label: 'Phụ kiện' },
                    { value: 'replacement', label: 'Thay thế' },
                  ],
                },
              ],
            },
          ],
        },
        { label: 'SEO', fields: [seoGroup] },
      ],
    },
    // Sidebar
    { name: 'productCode', label: 'Mã sản phẩm', type: 'text', unique: true, index: true, admin: { position: 'sidebar', readOnly: true } },
    { name: 'slug', label: 'Slug', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar' } },
    {
      name: 'verificationStatus',
      label: 'Trạng thái xác minh',
      type: 'select',
      required: true,
      defaultValue: 'pending_verification',
      index: true,
      options: [...VERIFICATION_STATUSES],
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishStatus',
      label: 'Trạng thái xuất bản',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      index: true,
      options: [...PUBLISH_STATUSES],
      admin: { position: 'sidebar' },
    },
    {
      name: 'priceDisplay',
      label: 'Cách hiển thị giá',
      type: 'select',
      defaultValue: 'request_quote',
      options: [...PRICE_DISPLAYS],
      admin: { position: 'sidebar' },
    },
    { name: 'isFeatured', label: 'Nổi bật', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'isNew', label: 'Sản phẩm mới', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'verificationNote', label: 'Ghi chú xác minh', type: 'textarea', admin: { position: 'sidebar' } },
    { name: 'verifiedBy', label: 'Người xác minh', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar', readOnly: true } },
    { name: 'verifiedAt', label: 'Ngày xác minh', type: 'date', admin: { position: 'sidebar', readOnly: true } },
    { name: 'modelNormalized', type: 'text', index: true, admin: { hidden: true } },
    ...systemFields,
  ],
}
