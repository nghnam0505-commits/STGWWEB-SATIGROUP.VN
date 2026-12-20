# Yêu cầu báo giá, BOQ và liên hệ (Phase 5)

## Trang công khai
| URL | Form | Ghi chú |
|---|---|---|
| `/yeu-cau-bao-gia` | Báo giá | `?sp=slug1,slug2` điền sẵn sản phẩm (chỉ SP đang công khai), `?giai-phap=slug` gắn giải pháp, `?model=` điền model khách tìm không thấy. Có đính kèm file (không bắt buộc) |
| `/gui-boq` | Gửi BOQ | Bắt buộc ít nhất 1 file |
| `/lien-he` | Liên hệ tư vấn | Bắt buộc nội dung |
| `/cam-on?ma=RFQ-…` | Trang cảm ơn | `noindex`, hiển thị mã yêu cầu |

Nút "Yêu cầu báo giá" trên trang sản phẩm, trang so sánh ("Báo giá tất cả"), trang giải pháp và trang tìm kiếm trống đều trỏ tới form với dữ liệu điền sẵn.

## Xử lý khi khách gửi
1. Bẫy bot: trường ẩn `website` hoặc gửi trong < 2,5 giây → báo thành công giả, **không lưu**.
2. Giới hạn 5 lần / 10 phút cho mỗi IP (IP được băm bằng `PAYLOAD_SECRET`, không lưu IP gốc).
3. Kiểm tra dữ liệu: họ tên, SĐT Việt Nam (chuẩn hóa về `0xxxxxxxxx`), email, MST 10 số, đồng ý xử lý dữ liệu (Nghị định 13/2023).
4. File: tối đa 5 file, 20 MB/file, 50 MB tổng; định dạng PDF, Excel, Word, CSV, PNG/JPG, DWG; **kiểm tra theo nội dung file** (đổi đuôi `.exe` → `.pdf` bị từ chối); tên file được làm sạch.
5. Lưu vào `rfq-requests` (mã `RFQ-YYMMDD-XXXX`), file vào `rfq-files` (bucket S3 riêng tư `S3_BUCKET_PRIVATE`).
6. Gửi email tới `RFQ_NOTIFY_EMAIL` (mặc định `admin@satigroup.vn`, reply-to = email khách, có link mở trong admin) và email xác nhận cho khách. Lỗi gửi email không làm mất yêu cầu.

## Quản trị (`Khách hàng` › `Yêu cầu báo giá & liên hệ`)
- Trạng thái: Mới → Đang xử lý → Đã báo giá → Thành công / Không thành công / Spam. Lần đổi trạng thái đầu tiên ghi `Bắt đầu xử lý lúc`.
- Phân công `Người phụ trách`. Vai trò **Kỹ thuật chỉ thấy yêu cầu (và file) được giao**.
- Quyền: Super Admin toàn quyền; Kinh doanh xem/sửa; Product Manager, Kỹ thuật chỉ xem; Marketing, Viewer không thấy. Không ai tạo yêu cầu qua API/admin (chỉ từ form website).
- File đính kèm chỉ tải được khi đăng nhập và có quyền xem yêu cầu.
- Dashboard có thẻ "Yêu cầu báo giá mới".

## Cấu hình
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`, `EMAIL_FROM_ADDRESS`, `EMAIL_FROM_NAME`, `RFQ_NOTIFY_EMAIL`, `S3_BUCKET_PRIVATE`. Nginx cần `client_max_body_size 55m` và đặt `X-Real-IP`.
