# Hướng dẫn phát triển (local)

Yêu cầu: Node.js 22.23+, pnpm 10, Docker.

```bash
cp .env.example .env              # điền PAYLOAD_SECRET (openssl rand -hex 32)
docker compose up -d              # PostgreSQL, S3 (RustFS), Mailpit
pnpm install
pnpm seed                         # 6 vai trò + Super Admin (SEED_ADMIN_EMAIL/PASSWORD)
pnpm dev                          # http://localhost:3000, admin: /admin
```

| Dịch vụ | Địa chỉ |
|---|---|
| Website | http://localhost:3000 |
| Admin | http://localhost:3000/admin |
| Design system | http://localhost:3000/dev/ui (chặn trên production) |
| S3 console (RustFS) | http://localhost:9001 (satigroup / satigroup-dev-secret) |
| Mailpit (email thử) | http://localhost:8025 |

## Lệnh

| Lệnh | Mục đích |
|---|---|
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript |
| `pnpm test:int` | Unit + tích hợp DB (cần `docker compose up -d`) |
| `pnpm build` | Build production |
| `pnpm generate:types` | Sinh `src/payload-types.ts` sau khi sửa collection |
| `pnpm generate:importmap` | Sinh import map khi thêm component admin |
| `pnpm migrate:create <ten>` | Tạo migration sau khi sửa schema (bắt buộc trước khi merge) |
| `pnpm migrate` | Chạy migration |

## Quy ước

- Khi dev, Payload tự đẩy schema vào DB. **Trước khi merge** phải tạo migration bằng `pnpm migrate:create`; production chỉ chạy migration.
- Mọi collection mới: dùng `crudAccess()`/`allow()` trong `src/access`, thêm `systemFields` + `setSystemFields`, và tự động có audit log qua `withAuditLog`.
- Quyền mới: sửa ma trận trong `src/access/roles.ts` **và** test trong `tests/int/access.int.spec.ts`.
- Commit theo Conventional Commits (`feat(catalog): ...`, `fix(rfq): ...`).
- Không commit `.env`, mật khẩu, khóa API.
