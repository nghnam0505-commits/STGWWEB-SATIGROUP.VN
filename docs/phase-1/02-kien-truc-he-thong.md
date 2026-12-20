# 02 – Kiến trúc hệ thống đề xuất

## 1. Quyết định công nghệ (giữ đúng stack đã chốt)

| Thành phần | Lựa chọn | Phiên bản tham chiếu (npm, 20/12/2026) | Ghi chú |
|---|---|---|---|
| Framework web | Next.js App Router | 16.5.x | Payload 3.97 hỗ trợ Next `>=16.4.5 <17` hoặc 15.4.11+ |
| Ngôn ngữ | TypeScript (strict) | 5.x | Dùng type sinh tự động từ Payload (`payload-types.ts`) |
| CMS / Admin | Payload CMS 3 | 3.97.0 | Chạy **bên trong** app Next.js (`/admin`, `/api`), không phải server riêng |
| Database | PostgreSQL | 17 hoặc 18 | Adapter `@payloadcms/db-postgres` (Drizzle), `idType: 'uuid'`, migrations có version |
| UI | Tailwind CSS + bộ component nội bộ (Radix primitives / shadcn-style) | Tailwind 4 | Design system navy / technology blue / neutral gray |
| Storage | S3-compatible | | `@payloadcms/storage-s3`. Hai bucket: `public-media` (ảnh, datasheet công khai) và `private-files` (file RFQ/BOQ, chỉ truy cập qua URL ký có hạn) |
| Tìm kiếm | PostgreSQL `unaccent` + `pg_trgm` + full-text | | Đủ cho 5.000 sản phẩm. Thiết kế qua interface `SearchProvider` để thay bằng Meilisearch sau mà không sửa UI |
| Email | SMTP / dịch vụ email giao dịch | | `@payloadcms/email-nodemailer`. Cấu hình bằng biến môi trường |
| Chống spam | Cloudflare Turnstile (hoặc reCAPTCHA) + honeypot + rate limit | | |
| Reverse proxy | Nginx | | TLS (Let's Encrypt), HTTP/2, gzip/brotli, cache static, giới hạn body upload |
| Triển khai | Docker Compose trên VPS | | `app`, `postgres`, `nginx`, `minio` (nếu tự host S3), `backup` |
| Test | Vitest (unit), Playwright (E2E), ESLint, `tsc --noEmit` | | Chạy trong CI (GitHub Actions) |

**Không đổi công nghệ.** Không có lý do kỹ thuật nào để rời khỏi stack đã chốt. Payload 3 chạy chung tiến trình với Next.js nên chỉ có **một ứng dụng để deploy**, giảm chi phí vận hành.

## 2. Sơ đồ tổng thể

```mermaid
flowchart LR
  U[Khách hàng B2B/B2C<br/>trình duyệt] -->|HTTPS| N[Nginx<br/>TLS · rate limit · cache tĩnh]
  A[Nhân viên SatiGroup] -->|HTTPS /admin| N
  N --> APP

  subgraph APP[Container app: Next.js 16 + Payload 3]
    direction TB
    FE[Website public<br/>App Router · SSG/ISR]
    ADM[Payload Admin /admin<br/>giao diện tiếng Việt]
    API[REST/GraphQL Payload + Route Handlers<br/>/api/search · /api/rfq · /api/import]
    HK[Hooks: audit log · revalidate · slug · email]
  end

  APP --> PG[(PostgreSQL<br/>unaccent · pg_trgm)]
  APP --> S3[(S3-compatible<br/>public-media · private-files)]
  APP --> MAIL[SMTP / Email giao dịch]
  B[Backup job<br/>pg_dump + sync S3] --> PG
  B --> S3
  B --> OFF[(Kho backup<br/>ngoài máy chủ)]
  APP -. tương lai .-> ERP[Phần mềm kho / bán hàng<br/>qua InventoryReferences]
```

## 3. Cấu trúc thư mục dự án (Phase 2 sẽ tạo)

```
satigroup-web/
├─ src/
│  ├─ app/
│  │  ├─ (frontend)/            # website public
│  │  │  ├─ [locale]/…           # chuẩn bị i18n (vi mặc định không có tiền tố, en = /en)
│  │  │  ├─ san-pham/…  thuong-hieu/…  giai-phap/…  du-an/…  tin-tuc/…
│  │  │  └─ sitemap.ts  robots.ts
│  │  ├─ (payload)/admin/…       # admin Payload
│  │  └─ api/                    # route handlers: search, rfq, import, export
│  ├─ collections/               # mỗi collection một file
│  ├─ globals/                   # SiteSettings, SEOSettings, Navigation, Footer
│  ├─ access/                    # ma trận RBAC, hàm kiểm tra quyền
│  ├─ hooks/                     # auditLog, revalidate, normalizeModel, rfqNotify
│  ├─ lib/
│  │  ├─ search/                 # SearchProvider (Postgres → Meilisearch)
│  │  ├─ pricing/                # quy tắc hiển thị giá
│  │  ├─ import/                 # parse Excel, validate, preview, commit, rollback
│  │  └─ seo/                    # metadata, JSON-LD
│  ├─ components/ui/             # design system
│  └─ payload.config.ts
├─ migrations/                   # migration Payload/Drizzle có version
├─ seed/                         # catalog-300-khoi-tao.csv, danh mục, thông số
├─ tests/{unit,e2e}/
├─ docker/ (Dockerfile, nginx.conf, compose.*.yml, backup/)
├─ docs/  (tài liệu Phase 1 chuyển vào đây)
└─ .env.example                  # không bao giờ commit .env
```

## 4. Chiến lược render & hiệu năng

| Loại trang | Render | Làm mới |
|---|---|---|
| Trang chủ, giới thiệu, giải pháp, dự án, tin tức, thương hiệu, chi tiết sản phẩm | SSG + ISR | `revalidateTag` gọi từ hook `afterChange` của Payload khi nội dung đổi (không chờ hết hạn cache) |
| Danh mục sản phẩm (có bộ lọc) | SSR có cache theo query, kết quả phân trang phía server (24 SP/trang) | Không bao giờ tải cả 300 SP về trình duyệt |
| Autocomplete model | Route handler `/api/search/suggest`, debounce 200ms, trả tối đa 8 gợi ý | Cache ngắn 60s |
| Form RFQ/BOQ | Server Action / route handler, upload thẳng lên bucket private qua URL ký | |
| Admin | Payload (client) | |

Ảnh: `next/image` với AVIF/WebP, `sizes` theo breakpoint, lazy load ngoài viewport đầu tiên. Mục tiêu Core Web Vitals: LCP < 2.5s, CLS < 0.1, INP < 200ms trên mobile 4G.

## 5. Đa ngôn ngữ

- Bật **Payload localization** ngay từ Phase 2 với `locales: ['vi', 'en']`, `defaultLocale: 'vi'`, `fallback: true`. Chỉ các trường văn bản hiển thị (tên, mô tả, SEO, nhãn thông số) được đánh dấu `localized`. Model, mã P/N, SKU, giá **không** localized.
- URL: tiếng Việt không có tiền tố (`/san-pham/...`), tiếng Anh dùng `/en/products/...`. Slug được localized.
- Giai đoạn đầu chỉ xuất bản `vi`. Route `/en` trả 404 cho đến khi bật cờ `ENABLE_EN=true`, tránh index trang rỗng.
- `hreflang` sinh tự động khi một trang có bản dịch đã xuất bản.

## 6. Bảo mật (thiết kế ngay từ đầu)

| Yêu cầu | Cách thực hiện |
|---|---|
| HTTPS | Nginx + Let's Encrypt, HSTS, chuyển hướng HTTP → HTTPS |
| RBAC | 6 vai trò, ma trận quyền trong `src/access/` (xem tài liệu 04), kiểm tra ở cấp collection **và** cấp trường (giá vốn, tồn kho) |
| Mật khẩu | Payload auth (PBKDF2 có salt). Chính sách độ dài ≥ 12, khóa tài khoản sau 5 lần sai (`maxLoginAttempts`, `lockTime`) |
| Phiên đăng nhập | Cookie `HttpOnly`, `Secure`, `SameSite=Lax`, CSRF whitelist domain (`csrf` trong config Payload) |
| Rate limit | Nginx `limit_req` cho `/api/rfq`, `/api/search`, `/admin/login`. Thêm giới hạn theo IP trong app cho form |
| Input validation | Zod schema dùng chung cho form public và route handler. Payload validate ở tầng collection |
| Upload | Danh sách cho phép: PDF, XLSX, XLS, DOCX, DWG, ZIP. Kiểm tra **cả** đuôi file và magic bytes (MIME thật), tối đa 25 MB/file, 5 file/yêu cầu, đổi tên file thành UUID, lưu bucket private, không bao giờ phục vụ file inline. Có hook để gắn ClamAV quét virus (khuyến nghị bật ở Phase 6) |
| Header bảo mật | CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'` |
| Audit log | Hook `afterChange` / `afterDelete` / `afterLogin` ghi vào `audit-logs`. Collection này chỉ cho phép tạo, không ai sửa/xóa được (kể cả Super Admin qua UI) |
| Secrets | Chỉ qua biến môi trường. `.env.example` không chứa giá trị thật. Bật secret scanning trên GitHub |
| Dữ liệu nhạy cảm | Giá vốn, giá đại lý, tồn kho: field-level access + loại khỏi mọi API public + test tự động đảm bảo không lộ ra HTML |

## 7. Backup & khôi phục

- **Database:** `pg_dump` nén mỗi ngày lúc 02:00, giữ 7 bản ngày, 4 bản tuần, 6 bản tháng. Bật WAL archiving nếu cần RPO < 24h.
- **File storage:** đồng bộ bucket sang kho thứ hai (khác máy chủ, khác nhà cung cấp nếu được) mỗi ngày.
- **Mã hóa** bản backup trước khi đưa ra ngoài.
- **Diễn tập khôi phục** mỗi quý và bắt buộc trước go-live: khôi phục vào môi trường staging, đối chiếu số bản ghi.
- Tài liệu `docs/backup-restore.md` viết ở Phase 6, kèm script `restore.sh`.

## 8. Môi trường

| Môi trường | Mục đích | Ghi chú |
|---|---|---|
| Local | Phát triển với Claude Code | Docker Compose: postgres + minio |
| Staging | Nghiệm thu từng phase, UAT | Chặn index (`X-Robots-Tag: noindex`), bảo vệ bằng Basic Auth |
| Production | satigroup.vn | Chỉ deploy khi chủ dự án đồng ý |

## 9. Khả năng mở rộng & tích hợp tương lai

- **1.000–5.000 sản phẩm:** chỉ mục trigram trên model/P/N, chỉ mục tổ hợp trên bảng thông số, phân trang server. Không cần đổi kiến trúc.
- **Tìm kiếm nâng cao:** thay `PostgresSearchProvider` bằng `MeilisearchProvider` khi cần typo-tolerance hoặc > 10.000 SP.
- **Kho / bán hàng / ERP:** bảng `inventory-references` lưu `external_system` + `external_id` cho từng biến thể. Đồng bộ qua job hoặc webhook, không sửa schema sản phẩm.
- **Tài khoản đại lý (giá sỉ):** collection `customers` (auth tách biệt với `users` quản trị) bổ sung ở phase sau. Schema giá đã sẵn loại `wholesale`.
- **Đa ngôn ngữ:** đã bật localization từ đầu.
