import type { CollectionBeforeChangeHook, Field } from 'payload'

/** Trường created_by / updated_by dùng chung cho mọi collection nghiệp vụ */
export const systemFields: Field[] = [
  {
    name: 'createdBy',
    label: 'Người tạo',
    type: 'relationship',
    relationTo: 'users',
    admin: { position: 'sidebar', readOnly: true },
    access: { update: () => false },
  },
  {
    name: 'updatedBy',
    label: 'Người cập nhật cuối',
    type: 'relationship',
    relationTo: 'users',
    admin: { position: 'sidebar', readOnly: true },
    access: { update: () => false },
  },
]

/** Gán người tạo / người sửa từ tài khoản đang đăng nhập */
export const setSystemFields: CollectionBeforeChangeHook = ({ data, operation, req }) => {
  const userId = req.user?.collection === 'users' ? req.user.id : undefined
  if (!userId) return data
  if (operation === 'create') data.createdBy = userId
  data.updatedBy = userId
  return data
}
