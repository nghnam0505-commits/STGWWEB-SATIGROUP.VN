# Lỗi / hạn chế đã biết

| Phase | Mô tả | Mức | Kế hoạch |
|---|---|---|---|
| 2 | Test E2E Playwright (`tests/e2e`) chưa chạy trong CI | Thấp | Bật ở Phase 3 khi có luồng catalog |
| 2 | ~~Trang chủ tạm~~ → đã thay bằng trang chủ 9 khối (Phase 4) | — | Đã xong |
| 2 | ~~Thẻ dashboard RFQ hiển thị "—"~~ → đã có collection `rfq-requests` | — | Đã xong (Phase 5) |
| 2 | Logo dạng chữ "SatiGroup", chưa có file logo gốc | Thấp | Thay khi có file SVG/AI |
| 2 | Sao lưu chưa tự đẩy ra kho ngoài máy chủ, chưa có quét virus file upload | Trung bình | Phase 6 |
| 3 | Bộ lọc/facet tính trong bộ nhớ trên danh sách sản phẩm công khai của danh mục. Đủ nhanh tới vài nghìn mã; nếu vượt ~10.000 mã cần chuyển sang SQL + cache | Thấp | Theo dõi khi catalog lớn |
| 3 | Cả 300 sản phẩm seed đang "Chờ xác minh" nên website chưa hiển thị sản phẩm nào (đúng quy tắc). Cần kỹ thuật xác minh thông số + nguồn rồi công khai trong admin | Trung bình | Việc nhập liệu của SatiGroup |
| 3 | Import Excel không đổi trạng thái xác minh/công khai (cố ý); dùng nút "Công khai hàng loạt" trong danh sách sản phẩm | — | Đã có |
| 3 | Import Excel không xóa giá trị thông số (ô trống = không đổi) | Thấp | Xóa trong admin |
| 3 | ~~Trang `/yeu-cau-bao-gia`~~ → đã làm | — | Đã xong (Phase 5) |
| 3 | Ảnh sản phẩm dùng `<img>`; tối ưu ảnh (next/image + S3 loader) và sitemap sản phẩm làm ở Phase 6 | Thấp | Phase 6 |
| 4 | Số liệu năng lực (150+ dự án, 300+ kỹ sư, 99.982%, 1,250+ tCO₂e) và 4 dự án lấy từ website cũ, đánh dấu `dataSource = legacy_site`, tên khách hàng ẩn. Cần SatiGroup xác nhận/sửa trong CMS | Trung bình | Việc nhập liệu của SatiGroup |
| 4 | Dự án chưa có ảnh thật (chỉ hiện ảnh có tick "Ảnh do SatiGroup sở hữu"); giải pháp/tin tức chưa có ảnh | Thấp | Tải ảnh trong admin |
| 4 | Chưa có bài tin tức nào; trang `/tin-tuc` hiện thông báo trống | Thấp | Marketing đăng bài |
| 4 | ~~Form liên hệ/báo giá/BOQ~~ → đã làm | — | Đã xong (Phase 5) |
| 4 | Nội dung tiếng Anh (locale `en`) chưa nhập; trang công khai mới hiển thị tiếng Việt | Thấp | Sau khi ra mắt |
| 5 | Giới hạn tần suất gửi form lưu trong bộ nhớ tiến trình (đủ cho 1 VPS). Chạy nhiều instance cần Redis | Thấp | Khi mở rộng |
| 5 | File khách gửi được kiểm tra định dạng theo nội dung nhưng chưa quét virus (ClamAV) | Trung bình | Phase 6 |
| 5 | Chưa có CAPTCHA (đang dùng bẫy bot + thời gian điền + giới hạn 5 lần/10 phút/IP). Nếu bị spam nhiều sẽ thêm Cloudflare Turnstile | Thấp | Theo dõi sau ra mắt |
| 5 | Email gửi qua SMTP cấu hình ở biến môi trường; production cần tài khoản SMTP thật (Google Workspace/Zoho/SES) và bản ghi SPF/DKIM cho satigroup.vn | Trung bình | Trước khi ra mắt |
