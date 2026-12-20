# 03 – Sitemap, cấu trúc URL và SEO

## 1. Sitemap (20 trang theo Master Prompt + trang hệ thống)

```mermaid
flowchart TD
  H[Trang chủ /] --> GT[Giới thiệu /gioi-thieu]
  GT --> NL[Năng lực doanh nghiệp /nang-luc]
  H --> GP[Giải pháp /giai-phap]
  GP --> GPD[Chi tiết giải pháp /giai-phap/:slug]
  H --> SP[Catalog sản phẩm /san-pham]
  SP --> DM[Danh mục /danh-muc/:slug<br/>danh mục con /danh-muc/:cha/:con]
  DM --> SPD[Chi tiết sản phẩm /san-pham/:slug]
  SP --> SS[So sánh /so-sanh]
  H --> TH[Thương hiệu /thuong-hieu]
  TH --> THD[Chi tiết thương hiệu /thuong-hieu/:slug]
  H --> DA[Dự án /du-an]
  DA --> DAD[Chi tiết dự án /du-an/:slug]
  H --> TL[Tài liệu kỹ thuật /tai-lieu]
  H --> TT[Tin tức /tin-tuc]
  TT --> TTD[Chi tiết tin /tin-tuc/:slug]
  H --> LH[Liên hệ /lien-he]
  H --> BG[Yêu cầu báo giá /yeu-cau-bao-gia]
  H --> BOQ[Gửi BOQ /gui-boq]
  H --> CS[Chính sách bảo mật /chinh-sach-bao-mat]
  H --> DK[Điều khoản sử dụng /dieu-khoan-su-dung]
```

| # | Trang | URL (VI) | URL (EN, giai đoạn sau) | Render | Index |
|---|---|---|---|---|---|
| 1 | Trang chủ | `/` | `/en` | ISR | ✓ |
| 2 | Giới thiệu SatiGroup | `/gioi-thieu` | `/en/about` | ISR | ✓ |
| 3 | Năng lực doanh nghiệp | `/nang-luc` | `/en/capabilities` | ISR | ✓ |
| 4 | Giải pháp | `/giai-phap` | `/en/solutions` | ISR | ✓ |
| 5 | Chi tiết giải pháp | `/giai-phap/{slug}` | `/en/solutions/{slug}` | ISR | ✓ |
| 6 | Catalog sản phẩm | `/san-pham` | `/en/products` | SSR + cache | ✓ (trang 1) |
| 7 | Chi tiết sản phẩm | `/san-pham/{slug}` | `/en/products/{slug}` | ISR | ✓ nếu verified + published |
| 8 | Danh mục sản phẩm | `/danh-muc/{slug}` và `/danh-muc/{cha}/{con}` | `/en/categories/...` | SSR + cache | ✓ (không tham số lọc) |
| 9 | Thương hiệu | `/thuong-hieu` | `/en/brands` | ISR | ✓ |
| 10 | Chi tiết thương hiệu | `/thuong-hieu/{slug}` | `/en/brands/{slug}` | ISR | ✓ |
| 11 | Dự án | `/du-an` | `/en/projects` | ISR | ✓ |
| 12 | Chi tiết dự án | `/du-an/{slug}` | `/en/projects/{slug}` | ISR | ✓ |
| 13 | Tài liệu kỹ thuật | `/tai-lieu` (lọc theo hãng/loại) | `/en/documents` | SSR | ✓ (trang 1) |
| 14 | Tin tức | `/tin-tuc` | `/en/news` | ISR | ✓ |
| 15 | Chi tiết tin tức | `/tin-tuc/{slug}` | `/en/news/{slug}` | ISR | ✓ |
| 16 | Liên hệ | `/lien-he` | `/en/contact` | SSG | ✓ |
| 17 | Yêu cầu báo giá | `/yeu-cau-bao-gia` (nhận `?sp=` để điền sẵn) | `/en/request-quote` | SSR | ✓ (không tham số) |
| 18 | Gửi BOQ | `/gui-boq` | `/en/submit-boq` | SSG | ✓ |
| 19 | Chính sách bảo mật | `/chinh-sach-bao-mat` | `/en/privacy-policy` | SSG | ✓ |
| 20 | Điều khoản sử dụng | `/dieu-khoan-su-dung` | `/en/terms` | SSG | ✓ |
| + | So sánh sản phẩm | `/so-sanh?ids=…` | | CSR | ✗ noindex |
| + | Tìm kiếm | `/tim-kiem?q=…` | | SSR | ✗ noindex |
| + | Cảm ơn sau gửi form | `/cam-on` | | SSG | ✗ noindex |
| + | 404 / 500 | | | | ✗ |

**Menu chính** (theo tài liệu "Kiến trúc đề nghị"): Trang chủ · Giới thiệu · Giải pháp · Sản phẩm · Thương hiệu · Dự án · Tài liệu kỹ thuật · Tin tức · Liên hệ. Nút CTA cố định góc phải header: **Yêu cầu báo giá**.

## 2. Quy tắc URL & slug

- Chữ thường, không dấu, nối bằng `-`, sinh tự động từ tên, sửa được trong CMS, **duy nhất trong collection**.
- Slug sản phẩm = `{brand}-{model}` chuẩn hóa. Ví dụ `Ruijie RG-ES226GC-P` → `/san-pham/ruijie-rg-es226gc-p` (khớp ví dụ trong tài liệu "Công nghệ nền tảng"). Ký tự đặc biệt như `(`, `)`, `/`, `+`, `[` được chuyển thành `-`: `Falco CTRL-1DR-CF/IP(2.0A)-CU` → `falco-ctrl-1dr-cf-ip-2-0a-cu`.
- Slug **không** dùng làm mã định danh. Mọi quan hệ dùng UUID, nên đổi slug không làm vỡ dữ liệu.
- Khi slug của trang đã xuất bản thay đổi, hook tự tạo bản ghi 301 trong `redirects`.
- Sản phẩm nằm trong nhiều danh mục vẫn chỉ có **một URL** (`/san-pham/{slug}`), breadcrumb theo danh mục chính.

## 3. Chống URL rác từ bộ lọc

- Tham số lọc/sắp xếp/phân trang (`?hang=`, `?poe=`, `?sort=`, `?page=`) → `<meta name="robots" content="noindex,follow">` và canonical về URL danh mục gốc. Ngoại lệ: `?page=2..n` có canonical tự trỏ và vẫn `index` để Google tìm thấy sản phẩm sâu.
- Chỉ tạo URL "đẹp" có thể index cho tổ hợp có giá trị SEO **khi admin chủ động tạo** (ví dụ landing "Switch PoE Ruijie") thông qua trang danh mục con, không sinh tự động.
- `robots.txt` chặn `/tim-kiem`, `/so-sanh`, `/api/`, `/admin`.

## 4. Checklist SEO kỹ thuật

| Hạng mục | Cách triển khai |
|---|---|
| Meta title/description | Trường SEO trên mọi collection có trang, mặc định sinh từ template trong global `SEOSettings` (ví dụ: `{Tên SP} – {Hãng} {Model} | SatiGroup`) |
| Canonical | Tự động, override được |
| Open Graph / Twitter | Ảnh OG mặc định trong `SEOSettings`. Sản phẩm, dự án, tin tức dùng ảnh chính |
| Sitemap XML | `sitemap.ts` tách thành nhiều file: pages, products, categories, brands, solutions, projects, news. Chỉ chứa nội dung `published` (và `verified` với sản phẩm). `lastmod` lấy từ `updatedAt` |
| Robots.txt | `robots.ts`. Staging luôn `Disallow: /` |
| Schema `Organization` + `LocalBusiness` | Trên toàn site: tên, MST, địa chỉ, hotline, logo |
| Schema `Product` | Chỉ sản phẩm verified. `offers` **chỉ khi** có giá public hợp lệ > 0. Không bịa `aggregateRating`/`review` |
| Schema `BreadcrumbList` | Mọi trang có breadcrumb |
| Schema `Article` / `NewsArticle` | Tin tức |
| Redirect 301 | Collection `redirects` (plugin Payload redirects) + middleware Next.js |
| Hình ảnh | `alt` bắt buộc khi upload, AVIF/WebP, responsive `sizes`, lazy loading |
| Hreflang | Khi bật EN |
| Core Web Vitals | Đo bằng Lighthouse CI ở Phase 6 (mục tiêu mobile ≥ 90 Performance, ≥ 95 SEO, ≥ 95 Accessibility) |
