# Nội dung doanh nghiệp (Phase 4)

## Collection & global
| Slug | Admin | Quyền (tạo / xuất bản) | Ghi chú |
|---|---|---|---|
| `solutions` | Giải pháp | Kỹ thuật, Super Admin / Kỹ thuật, Super Admin (Marketing sửa được) | 12 giải pháp seed, 6 nổi bật trên trang chủ |
| `projects` | Dự án | Marketing, Kỹ thuật / Marketing, Super Admin | `clientPublic` = được phép hiện tên khách; ảnh chỉ hiện khi tick "Ảnh do SatiGroup sở hữu"; `dataSource` = confirmed / legacy_site |
| `posts` | Tin tức | Marketing, Kỹ thuật / Marketing, Super Admin | Chuyên mục: kỹ thuật, công ty, sản phẩm, dự án |
| `pages` | Trang nội dung | Marketing / Marketing | `/gioi-thieu`, `/nang-luc` (phần giới thiệu), `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung` |
| global `site-settings` | Cài đặt website | Super Admin, Marketing sửa | Thông tin doanh nghiệp, hotline, email, bản đồ; các khối trang chủ (hero, số liệu, quy trình, cam kết, chứng nhận) |

Mọi nội dung có trạng thái **Nháp / Đã xuất bản**. Khách chỉ thấy bản đã xuất bản; vai trò không có quyền "publish" không chuyển được sang xuất bản (hook `guardPublish`). Slug tự tạo từ tiêu đề nếu để trống.

Thương hiệu hiện trên trang chủ: tick **Hiện trên trang chủ** trong Thương hiệu.

## Trang công khai
`/` (9 khối), `/gioi-thieu`, `/nang-luc`, `/giai-phap`, `/giai-phap/[slug]`, `/du-an`, `/du-an/[slug]`, `/tin-tuc` (`?chuyen_muc=`), `/tin-tuc/[slug]`, `/tai-lieu` (`?hang=&loai=&q=`), `/lien-he`, `/tim-kiem` (chuyển sang `/san-pham?q=`), và trang CMS bất kỳ ở `/[slug]`.

Header/footer đọc hotline, email, địa chỉ từ Cài đặt website.

## Dữ liệu khởi tạo
`pnpm seed:content` (chạy lại an toàn, không ghi đè bản đã có). Nội dung ở `src/scripts/content-data.ts`. Số liệu và dự án lấy từ website cũ theo yêu cầu (Q2–Q4) — sửa trong admin.
