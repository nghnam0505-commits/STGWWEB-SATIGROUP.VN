# 06 – Kế hoạch triển khai theo phase và tiêu chí nghiệm thu

Thời lượng là **ước tính** cho 1 người phụ trách làm cùng Claude Code, chưa tính thời gian chờ dữ liệu/xác nhận từ SatiGroup. Mỗi phase kết thúc bằng một buổi nghiệm thu trên **staging**. Không chuyển phase khi còn lỗi mức cao.

## Cổng chất lượng bắt buộc sau mỗi phase

1. `pnpm lint` không lỗi.
2. `pnpm typecheck` (`tsc --noEmit`) không lỗi.
3. `pnpm test` (Vitest) pass. Từ Phase 3 thêm `pnpm test:e2e` (Playwright) cho luồng chính.
4. `pnpm build` thành công.
5. Ghi lỗi tồn đọng vào `docs/known-issues.md` và sửa lỗi mức cao trước khi chuyển phase.
6. Cập nhật `README.md` và tài liệu trong `docs/`.
7. Commit theo chức năng (Conventional Commits: `feat(catalog): …`, `fix(rfq): …`), mỗi phase một nhánh + Pull Request để chủ dự án review.

---

## Phase 1 – Audit & Architecture ✅ (tài liệu này)

**Kết quả:** 7 tài liệu trong `phase-1/` + `seed/catalog-300-khoi-tao.csv`.
**Nghiệm thu:** chủ dự án duyệt kiến trúc, sitemap, ERD, wireframe, kế hoạch và trả lời danh sách câu hỏi mở (tài liệu 00).

## Phase 2 – Foundation (~2 tuần)

| Hạng mục | Kết quả |
|---|---|
| Khởi tạo repo | Next.js 16 + Payload 3 + TypeScript strict + Tailwind, ESLint/Prettier, Vitest, Playwright, Husky |
| Hạ tầng local | Docker Compose: Postgres (bật `unaccent`, `pg_trgm`), MinIO, Mailpit (bắt email khi dev) |
| Cấu hình Payload | UUID, localization vi/en, storage S3 2 bucket, email adapter, admin tiếng Việt (`@payloadcms/translations` vi) |
| Auth + RBAC | `users`, `roles` (seed 6 vai trò), thư viện `access/` + unit test ma trận quyền |
| Audit log | Hook chung cho mọi collection, collection `audit-logs` append-only |
| Admin shell | Nhóm menu tiếng Việt, dashboard rỗng có 8 thẻ số liệu |
| Design system | Token màu/typography/spacing, component: Button, Input, Select, Card, Badge, Breadcrumb, Pagination, Tabs, Skeleton, EmptyState, ErrorState, Toast. Trang `/dev/ui` để duyệt (chặn trên production) |
| Layout public | Header, mega menu, footer, trang 404/500 |
| CI | GitHub Actions chạy lint, typecheck, test, build cho mỗi PR |
| Staging | Server staging + Nginx + HTTPS + Basic Auth + noindex |

**Tiêu chí nghiệm thu Phase 2**
- [ ] Đăng nhập `/admin` bằng 6 vai trò; mỗi vai trò chỉ thấy đúng menu/collection theo ma trận (test tự động pass).
- [ ] Đăng nhập sai 5 lần bị khóa tạm thời.
- [ ] Mọi thao tác tạo/sửa/xóa sinh bản ghi audit log; không ai sửa/xóa được audit log.
- [ ] Upload ảnh lên S3 hoạt động; file trong bucket private không truy cập được bằng URL trực tiếp.
- [ ] Staging chạy HTTPS, trả header `X-Robots-Tag: noindex`.
- [ ] Không có secret nào trong repo (secret scanning sạch), có `.env.example`.
- [ ] Trang `/dev/ui` hiển thị đủ component ở 3 breakpoint (375 / 768 / 1280px).

## Phase 3 – Product Catalog (~3–4 tuần)

| Hạng mục | Kết quả |
|---|---|
| Collections | categories (cây), brands, products, product-variants, spec-definitions, documents, media, product-prices, inventory-references |
| Quy tắc dữ liệu | Chuẩn hóa model, UNIQUE chống trùng, hook chặn publish khi chưa verified, hook không cho giá ≤ 0 |
| Seed | 12 danh mục + danh mục con, bộ thông số theo nhóm (tài liệu 04 mục 4), 60 thương hiệu, 300 sản phẩm từ CSV (tất cả `pending_verification`) |
| Form sản phẩm admin | Ô thông số tự render theo danh mục chính, trạng thái xác minh, nguồn xác minh, nhân bản sản phẩm |
| Trang public | `/san-pham`, `/danh-muc/...`, `/san-pham/{slug}`, `/thuong-hieu`, `/thuong-hieu/{slug}`, `/so-sanh` |
| Tìm kiếm | `/api/search` + `/api/search/suggest`: theo tên, model, P/N, hãng, không dấu, một phần model (trigram), xếp hạng khớp chính xác model lên đầu |
| Bộ lọc | Facet động theo `spec-definitions.filterable` của danh mục, đếm số lượng, phân trang và sắp xếp phía server |
| Import/Export | Template Excel, preview, báo lỗi từng dòng, bảo vệ dữ liệu verified, rollback batch, export |

**Tiêu chí nghiệm thu Phase 3** (map tiêu chí tổng #2–#8, #17, #18)
- [ ] Import file seed 300 sản phẩm qua giao diện admin: preview đúng 300 dòng, 0 trùng, import xong đếm đủ 300 / 12 nhóm.
- [ ] Import lại cùng file: 0 tạo mới; dòng đụng sản phẩm verified bị bỏ qua nếu không tick xác nhận.
- [ ] Cố tình import file có dòng trùng model, thiếu trường bắt buộc: báo đúng số dòng và lý do; rollback batch trả dữ liệu về như trước.
- [ ] Tạo/sửa/archive sản phẩm, thương hiệu, danh mục nhiều cấp trong CMS.
- [ ] Tìm `es226` hoặc `RG ES226GC P` đều ra `RG-ES226GC-P`; tìm `hoa phat` ra sản phẩm Hòa Phát; autocomplete trả kết quả < 300 ms trên staging.
- [ ] Bộ lọc danh mục Switch khác bộ lọc danh mục UPS; URL có tham số lọc trả `noindex`.
- [ ] Trang danh mục không tải quá 24 sản phẩm/lần (kiểm tra network).
- [ ] Sản phẩm `pending_verification` **không** xuất hiện ở trang public, sitemap, tìm kiếm, API public (test E2E).
- [ ] Không trang nào hiển thị "0 đ"; sản phẩm không có giá public hiển thị "Liên hệ báo giá".
- [ ] Giá vốn và tồn kho không xuất hiện trong HTML/JSON public (test tự động quét response).
- [ ] Trang chi tiết có tải datasheet PDF (với sản phẩm mẫu đã verified và có tài liệu thật).
- [ ] So sánh 2–4 sản phẩm cùng nhóm hoạt động.

## Phase 4 – Corporate Website (~2–3 tuần)

| Hạng mục | Kết quả |
|---|---|
| Collections | solutions, projects, news, pages (block builder), globals site-settings / navigation / footer |
| Trang | Trang chủ (9 khối), Giới thiệu, Năng lực, Giải pháp + 12 trang chi tiết, Dự án + chi tiết, Tin tức + chi tiết, Tài liệu kỹ thuật, Liên hệ, Chính sách bảo mật, Điều khoản |
| Nội dung khởi tạo | Chuyển nội dung VI/EN đã kế thừa từ site cũ (tài liệu 01). Khối số liệu/dự án/chứng nhận tự ẩn khi chưa có dữ liệu xác nhận |
| Quy tắc dữ liệu | Dự án chỉ publish khi `evidence_confirmed`, ảnh có `owned_by_satigroup`; khách hàng chỉ hiện khi `client_public` |

**Tiêu chí nghiệm thu Phase 4** (map #1, #9, #10)
- [ ] Đủ 20 trang trong sitemap hoạt động, có breadcrumb, trạng thái loading/empty/error.
- [ ] Marketing tự tạo được tin tức, trang, dự án mà không cần developer.
- [ ] Trang giải pháp hiển thị thiết bị đề xuất lấy từ catalog (chỉ sản phẩm verified).
- [ ] Không có dự án, logo khách hàng hay ảnh công trình chưa được xác nhận trên site.
- [ ] Hiển thị đúng trên Chrome/Safari/Firefox, iOS Safari, Android Chrome ở 375 / 768 / 1280 / 1440px.

## Phase 5 – RFQ & BOQ (~2 tuần)

| Hạng mục | Kết quả |
|---|---|
| Form | Yêu cầu báo giá (nhiều dòng sản phẩm, autocomplete), Gửi BOQ, Liên hệ, form tư vấn trên trang giải pháp/sản phẩm (ghi `source_page`) |
| Upload an toàn | Whitelist PDF/XLSX/XLS/DOCX/DWG/ZIP, kiểm tra magic bytes, ≤ 25 MB, ≤ 5 file, tên file UUID, bucket private, URL tải có chữ ký hết hạn |
| Chống spam | Turnstile + honeypot + rate limit (vd. 5 yêu cầu/IP/giờ) |
| Admin | Danh sách, lọc theo trạng thái/nguồn/người phụ trách, phân công, đổi trạng thái, ghi chú, lịch sử (`rfq-events`), xuất Excel |
| Email | Email xác nhận cho khách (có mã RFQ), email thông báo cho nhóm Sales, email cho người được phân công |

**Tiêu chí nghiệm thu Phase 5** (map #11, #12)
- [ ] Gửi yêu cầu từ trang sản phẩm: sản phẩm được điền sẵn, admin thấy đúng nguồn.
- [ ] Upload file `.exe` đổi đuôi thành `.pdf` bị từ chối; file 30 MB bị từ chối; DWG và ZIP hợp lệ được nhận.
- [ ] Gửi quá giới hạn tần suất bị chặn với thông báo thân thiện.
- [ ] Sales phân công, đổi trạng thái, ghi chú; mọi thao tác hiện trong lịch sử và audit log.
- [ ] Xuất Excel danh sách RFQ theo bộ lọc.
- [ ] Khách và Sales nhận email (kiểm tra trên staging với hộp thư thật).

## Phase 6 – SEO & Hardening (~1–2 tuần)

| Hạng mục | Kết quả |
|---|---|
| SEO | Metadata, canonical, OG, sitemap XML nhiều file, robots, JSON-LD Organization/LocalBusiness/Product/Breadcrumb/Article, redirects |
| Hiệu năng | Lighthouse CI, tối ưu ảnh, font, bundle, cache Nginx |
| Bảo mật | Header bảo mật/CSP, rà soát OWASP Top 10, `pnpm audit`, ClamAV cho file upload (khuyến nghị) |
| Backup | Job backup DB + storage, mã hóa, đẩy ra kho ngoài, script restore, **diễn tập khôi phục** |
| Giám sát | Uptime monitor, log tập trung, cảnh báo lỗi (Sentry hoặc tương đương), cảnh báo dung lượng ổ đĩa |

**Tiêu chí nghiệm thu Phase 6** (map #15, #16)
- [ ] Lighthouse mobile trên trang chủ, danh mục, chi tiết sản phẩm: Performance ≥ 85, SEO ≥ 95, Accessibility ≥ 95, Best Practices ≥ 95.
- [ ] Google Rich Results Test hợp lệ cho Product, Breadcrumb, Organization, Article.
- [ ] Sitemap chỉ chứa URL public hợp lệ (không có sản phẩm pending, không có URL lọc).
- [ ] Khôi phục thành công DB + file từ bản backup vào server trống theo đúng tài liệu, đối chiếu số bản ghi khớp.
- [ ] Không còn lỗ hổng mức High/Critical trong `pnpm audit` và quét header bảo mật.

## Phase 7 – Data Migration & Go Live (~2 tuần + thời gian xác minh dữ liệu)

| Hạng mục | Kết quả |
|---|---|
| Dữ liệu | Nhóm Product/Technical xác minh sản phẩm (ưu tiên 7 Falco), nhập thông số, ảnh, datasheet, giá công khai được phép |
| Nội dung | Nội dung giới thiệu, năng lực, dự án đã xác nhận |
| Lưu trữ site cũ | Sao lưu toàn bộ site cũ trước khi đổi DNS |
| Redirect | Bảng 301 (tài liệu 01 mục 4) |
| UAT | Kịch bản UAT theo 6 vai trò, chủ dự án ký biên bản |
| Go-live | **Chỉ khi chủ dự án đồng ý bằng văn bản**: deploy production, đổi DNS, gửi sitemap lên Google Search Console, theo dõi 404 trong 2 tuần |
| Bàn giao | Tài liệu vận hành, hướng dẫn admin tiếng Việt, tài khoản, quy trình backup/restore |

**Tiêu chí nghiệm thu Phase 7** (map #13, #14, #17–#20)
- [ ] Toàn bộ 20 tiêu chí nghiệm thu tổng thể (bên dưới) đạt.
- [ ] Bản sao site cũ được lưu và kiểm tra mở được.
- [ ] Biên bản UAT có chữ ký chủ dự án.

---

## Bảng đối chiếu 20 tiêu chí nghiệm thu tổng thể

| # | Tiêu chí (Master Prompt mục 21) | Phase thực hiện | Cách kiểm chứng |
|---|---|---|---|
| 1 | Website hoạt động tốt trên desktop và mobile | 2, 4 | Playwright đa viewport + kiểm thử thủ công thiết bị thật |
| 2 | CMS quản lý được sản phẩm | 3 | Kịch bản CRUD trên staging |
| 3 | Import 300 sản phẩm bằng Excel | 3 | Import file seed, đếm 300 |
| 4 | Quản lý hãng và danh mục | 3 | Kịch bản CRUD |
| 5 | Tìm kiếm theo model | 3 | Test E2E với 10 model mẫu, có cả không dấu và một phần mã |
| 6 | Bộ lọc sản phẩm | 3 | Test E2E bộ lọc 3 danh mục khác nhau |
| 7 | Trang chi tiết sản phẩm | 3 | Kiểm tra đủ trường mục 8 Master Prompt |
| 8 | Có tài liệu PDF | 3 | Tải datasheet từ trang chi tiết và trang Tài liệu |
| 9 | Trang giải pháp | 4 | 12 trang giải pháp |
| 10 | Trang dự án | 4 | Danh sách + chi tiết |
| 11 | Form yêu cầu báo giá | 5 | Gửi thử, kiểm tra admin + email |
| 12 | Chức năng gửi BOQ | 5 | Upload DWG/XLSX/ZIP |
| 13 | Phân quyền | 2 | Unit test ma trận + thử 6 tài khoản |
| 14 | Audit log | 2 | Kiểm tra log sau thao tác |
| 15 | SEO cơ bản | 6 | Lighthouse, Rich Results, sitemap |
| 16 | Backup và restore | 6 | Diễn tập khôi phục |
| 17 | Không có thông tin kỹ thuật giả hoặc giá giả | 3, 7 | Mọi thông số public có `verified` + nguồn; không có giá ≤ 0 (ràng buộc DB) |
| 18 | Không công bố dữ liệu pending verification | 3 | Test E2E + kiểm tra sitemap/API |
| 19 | Không làm mất dữ liệu website cũ cần giữ | 1, 7 | Bản sao site cũ + checklist tài liệu 01 mục 3 |
| 20 | Có hướng dẫn triển khai và vận hành | 6, 7 | `docs/deployment.md`, `docs/operations.md`, `docs/backup-restore.md`, hướng dẫn admin |

**Tổng ước tính:** khoảng 12–15 tuần phát triển + thời gian xác minh dữ liệu sản phẩm (phụ thuộc nhân sự SatiGroup).
