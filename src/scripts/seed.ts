/**
 * Seed dữ liệu nền tảng: 6 vai trò + tài khoản Super Admin đầu tiên.
 * Chạy: pnpm seed   (đọc SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD từ .env)
 * Idempotent: chạy lại không tạo trùng.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { DEFAULT_ROLE_DOCS } from '@/collections/Roles'
import { ROLE_DESCRIPTIONS } from '@/access/roles'

export async function seedFoundation() {
  const payload = await getPayload({ config })

  for (const role of DEFAULT_ROLE_DOCS) {
    const existing = await payload.find({
      collection: 'roles',
      where: { code: { equals: role.code } },
      limit: 1,
      overrideAccess: true,
    })
    if (existing.totalDocs === 0) {
      await payload.create({
        collection: 'roles',
        overrideAccess: true,
        data: { ...role, description: ROLE_DESCRIPTIONS[role.code] },
      })
      payload.logger.info(`Đã tạo vai trò ${role.code}`)
    }
  }

  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    const { totalDocs } = await payload.count({ collection: 'users', where: { email: { equals: email } }, overrideAccess: true })
    if (totalDocs === 0) {
      await payload.create({
        collection: 'users',
        overrideAccess: true,
        data: { email, password, name: 'Super Admin', role: 'super_admin', active: true },
      })
      payload.logger.info(`Đã tạo Super Admin ${email}`)
    }
  } else {
    payload.logger.info('Bỏ qua tạo Super Admin (chưa đặt SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD)')
  }
}

await seedFoundation()
process.exit(0)
