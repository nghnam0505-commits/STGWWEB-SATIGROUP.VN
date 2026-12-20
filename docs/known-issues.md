# Lỗi / hạn chế đã biết

| Phase | Mô tả | Mức | Kế hoạch |
|---|---|---|---|
| 2 | Test E2E Playwright (`tests/e2e`) chưa chạy trong CI | Thấp | Bật ở Phase 3 khi có luồng catalog |
| 2 | ~~Trang chủ tạm~~ → đã thay bằng trang chủ 9 khối (Phase 4) | — | Đã xong |
| 2 | ~~Thẻ dashboard RFQ hiển thị "—"~~ → đã có collection `rfq-requests` | — | Đã xong (Phase 5) |
| 2 | Logo dạng chữ "SatiGroup", chưa có file logo gốc | Thấp | Thay khi có file SVG/AI |
| 2 | Sao lưu đẩy ra S3 ngoài máy chủ và quét virus đã có (Phase 6) nhưng **cần cấu hình** `BACKUP_S3_*` và bật profile `clamav` khi deploy | Trung bình | Phase 7 |
| 3 | Bộ lọc/facet tính trong bộ nhớ trên danh sách sản phẩm công khai của danh mục. Đủ nhanh tới vài nghìn mã; nếu vượt ~10.000 mã cần chuyển sang SQL + cache | Thấp | Theo dõi khi catalog lớn |
| 3 | Cả 300 sản phẩm seed đang "Chờ xác minh" nên website chưa hiển thị sản phẩm nào (đúng quy tắc). Cần kỹ thuật xác minh thông số + nguồn rồi công khai trong admin | Trung bình | Việc nhập liệu của SatiGroup |
| 3 | Import Excel không đổi trạng thái xác minh/công khai (cố ý); dùng nút "Công khai hàng loạt" trong danh sách sản phẩm | — | Đã có |
| 3 | Import Excel không xóa giá trị thông số (ô trống = không đổi) | Thấp | Xóa trong admin |
| 3 | ~~Trang `/yeu-cau-bao-gia`~~ → đã làm | — | Đã xong (Phase 5) |
| 3 | Ảnh dùng `<img>` với bản thu nhỏ WebP do CMS tạo sẵn (320/640/1280) + lazy load; chưa dùng next/image (srcset tự động). Sitemap đã có | Thấp | Theo dõi Lighthouse sau go-live |
| 4 | Số liệu năng lực (150+ dự án, 300+ kỹ sư, 99.982%, 1,250+ tCO₂e) và 4 dự án lấy từ website cũ, đánh dấu `dataSource = legacy_site`, tên khách hàng ẩn. Cần SatiGroup xác nhận/sửa trong CMS | Trung bình | Việc nhập liệu của SatiGroup |
| 4 | Dự án chưa có ảnh thật (chỉ hiện ảnh có tick "Ảnh do SatiGroup sở hữu"); giải pháp/tin tức chưa có ảnh | Thấp | Tải ảnh trong admin |
| 4 | Chưa có bài tin tức nào; trang `/tin-tuc` hiện thông báo trống | Thấp | Marketing đăng bài |
| 4 | ~~Form liên hệ/báo giá/BOQ~~ → đã làm | — | Đã xong (Phase 5) |
| 4 | Nội dung tiếng Anh (locale `en`) chưa nhập; trang công khai mới hiển thị tiếng Việt | Thấp | Sau khi ra mắt |
| 5 | Giới hạn tần suất gửi form lưu trong bộ nhớ tiến trình (đủ cho 1 VPS). Chạy nhiều instance cần Redis | Thấp | Khi mở rộng |
| 5 | ~~Chưa quét virus~~ → có ClamAV tùy chọn (`CLAMAV_HOST`); nếu ClamAV lỗi, file vẫn được nhận và ghi log | Thấp | Bật trên production |
| 5 | Chưa có CAPTCHA (đang dùng bẫy bot + thời gian điền + giới hạn 5 lần/10 phút/IP). Nếu bị spam nhiều sẽ thêm Cloudflare Turnstile | Thấp | Theo dõi sau ra mắt |
| 5 | Email gửi qua SMTP cấu hình ở biến môi trường; production cần tài khoản SMTP thật (Google Workspace/Zoho/SES) và bản ghi SPF/DKIM cho satigroup.vn | Trung bình | Trước khi ra mắt |
| 6 | Ảnh đã tải lên trước Phase 6 vẫn giữ bản thu nhỏ định dạng cũ (chỉ ảnh mới tạo WebP) | Thấp | Tải lại nếu cần |
| 6 | CSP hiện ở mức tối thiểu (frame-ancestors, base-uri, object-src, form-action); chưa giới hạn script-src vì trang quản trị Payload cần inline script | Thấp | Xem xét sau go-live |
| 6 | Bộ đệm redirect 60 giây theo từng tiến trình: sửa redirect trong CMS có hiệu lực sau tối đa 1 phút | — | Cố ý |

## VPS có CPU ảo đời cũ (không hỗ trợ x86-64-v2 / SSE4.1)
- Thư viện ảnh `sharp` (cả bản native lẫn WebAssembly) không chạy được trên loại CPU này. `src/lib/media/sharp.ts` sẽ tự bỏ qua sharp: website và upload vẫn hoạt động, ảnh được lưu nguyên bản nhưng không tạo cỡ thu nhỏ/WebP. Log khởi động in cảnh báo `[media] Không nạp được sharp`.
- Cách khắc phục triệt để: yêu cầu nhà cung cấp VPS đổi CPU model sang `host` (host-passthrough) hoặc loại có x86-64-v2, rồi build lại (`docker compose ... up -d --build app`). Có thể tạo lại các cỡ ảnh bằng cách lưu lại từng ảnh trong trang quản trị.
