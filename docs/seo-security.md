# SEO, bảo mật, vận hành (Phase 6)

## SEO
- `/sitemap.xml`: trang tĩnh + sản phẩm, danh mục, thương hiệu, giải pháp, dự án, tin tức, trang CMS. Truy vấn bằng quyền của khách nên **sản phẩm chờ xác minh, bản nháp không bao giờ xuất hiện**.
- `/robots.txt`: `ALLOW_INDEXING=true` → cho phép, chặn `/admin`, `/api/`, `/cam-on`, `/so-sanh`, `/tim-kiem`; khác → chặn toàn bộ (staging). Thẻ meta robots cũng theo biến này.
- Dữ liệu cấu trúc: Organization + LocalBusiness + WebSite (SearchAction) ở trang chủ; BreadcrumbList trên mọi trang có breadcrumb; Product (trang sản phẩm); NewsArticle (tin tức).
- Chuyển hướng: admin › SEO › Chuyển hướng (301/302). Áp dụng bởi `src/proxy.ts`, bộ đệm 60 giây. Seed sẵn `/?lang=en`, `/?lang=vi`, `/index.html` → `/` (URL của website cũ).

## Bảo mật
- Header: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, CSP tối thiểu; HSTS đặt ở Nginx.
- Nginx: giới hạn đăng nhập 5 lần/phút/IP, API 30 req/s, `client_max_body_size 55m`, Basic Auth cho staging.
- Đăng nhập admin: khóa 15 phút sau 5 lần sai (Payload).
- Form công khai: honeypot, thời gian điền, 5 lần/10 phút/IP, kiểm tra file theo nội dung, **quét virus ClamAV** khi đặt `CLAMAV_HOST` (bật service: `docker compose -f docker-compose.prod.yml --profile clamav up -d`).
- File khách gửi nằm ở bucket riêng tư, chỉ tải qua Payload khi có quyền.

## Sao lưu
`scripts/backup.sh` (cron 2h sáng): `pg_dump` + nén volume S3, giữ 14 bản, đẩy ra S3 ngoài máy chủ khi có `BACKUP_S3_BUCKET` (Cloudflare R2, AWS S3, Wasabi…). Khôi phục: `scripts/restore.sh`.

## Hiệu năng
- Ảnh: CMS tạo sẵn bản WebP 320/640/1280; thẻ sản phẩm dùng bản 640, lazy load.
- `/_next/static` cache 1 năm (Nginx), gzip.

## Kiểm thử
- `pnpm test:int`: unit + tích hợp DB (75 test).
- `pnpm test:e2e`: Playwright (11 test: trang chính, 404, form liên hệ/báo giá/BOQ, robots, sitemap, redirect, admin). CI chạy E2E trên bản build `standalone` với DB đã migrate + seed.
