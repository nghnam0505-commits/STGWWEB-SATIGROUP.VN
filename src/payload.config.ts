import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { richTextEditor } from './lib/editor'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { s3Storage } from '@payloadcms/storage-s3'
import { en } from '@payloadcms/translations/languages/en'
import { vi } from '@payloadcms/translations/languages/vi'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { loadSharp } from './lib/media/sharp'

import { AuditLogs } from './collections/AuditLogs'
import { Brands } from './collections/catalog/Brands'
import { Categories } from './collections/catalog/Categories'
import { Documents } from './collections/catalog/Documents'
import { ImportBatches } from './collections/catalog/ImportBatches'
import { InventoryReferences } from './collections/catalog/InventoryReferences'
import { ProductPrices } from './collections/catalog/ProductPrices'
import { Products } from './collections/catalog/Products'
import { ProductVariants } from './collections/catalog/ProductVariants'
import { SpecDefinitions } from './collections/catalog/SpecDefinitions'
import { Pages } from './collections/content/Pages'
import { RfqFiles } from './collections/leads/RfqFiles'
import { RfqRequests } from './collections/leads/RfqRequests'
import { Redirects } from './collections/seo/Redirects'
import { Posts } from './collections/content/Posts'
import { Projects } from './collections/content/Projects'
import { Solutions } from './collections/content/Solutions'
import { SiteSettings } from './globals/SiteSettings'
import { Media } from './collections/Media'
import { Roles } from './collections/Roles'
import { Users } from './collections/Users'
import { withAuditLog } from './hooks/auditLog'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
const s3Enabled = Boolean(process.env.S3_ENDPOINT)
const s3Config = {
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION || 'us-east-1',
  forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  },
}

export default buildConfig({
  serverURL,
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' – Quản trị SatiGroup' },
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      beforeDashboard: ['@/components/admin/Dashboard#Dashboard'],
      afterNavLinks: ['@/components/admin/ImportView#ImportNavLink'],
      views: {
        importExcel: { Component: '@/components/admin/ImportView#ImportView', path: '/import-excel' },
      },
    },
  },
  // Giao diện quản trị tiếng Việt
  i18n: {
    supportedLanguages: { vi, en },
    fallbackLanguage: 'vi',
  },
  // Nội dung đa ngôn ngữ: tiếng Việt mặc định, chuẩn bị tiếng Anh
  localization: {
    locales: [
      { code: 'vi', label: 'Tiếng Việt' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'vi',
    fallback: true,
  },
  collections: withAuditLog([
    Products,
    ProductVariants,
    Categories,
    Brands,
    SpecDefinitions,
    Documents,
    ProductPrices,
    InventoryReferences,
    Solutions,
    Projects,
    Posts,
    Pages,
    RfqRequests,
    RfqFiles,
    Redirects,
    Media,
    ImportBatches,
    Users,
    Roles,
    AuditLogs,
  ]),
  globals: [SiteSettings],
  editor: richTextEditor,
  // Chỉ chấp nhận cookie đăng nhập từ chính domain của website
  cors: [serverURL],
  csrf: [serverURL],
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    idType: 'uuid',
    migrationDir: path.resolve(dirname, 'migrations'),
    // Production chạy migration khi khởi động; dev dùng push schema tự động
    prodMigrations: migrations,
  }),
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'no-reply@satigroup.vn',
        defaultFromName: process.env.EMAIL_FROM_NAME || 'SatiGroup',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === 'true',
          auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
        },
      })
    : undefined,
  sharp: await loadSharp(),
  plugins: [
    nestedDocsPlugin({
      collections: ['categories'],
      generateLabel: (_, doc) => String(doc.name ?? ''),
      generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
    }),
    s3Storage({
      enabled: s3Enabled,
      collections: { media: true, documents: true },
      bucket: process.env.S3_BUCKET_PUBLIC || 'public-media',
      config: s3Config,
    }),
    // File khách gửi: bucket riêng tư, luôn đi qua kiểm tra quyền của Payload
    s3Storage({
      enabled: s3Enabled,
      collections: { 'rfq-files': true },
      bucket: process.env.S3_BUCKET_PRIVATE || 'private-files',
      config: s3Config,
    }),
  ],
})
