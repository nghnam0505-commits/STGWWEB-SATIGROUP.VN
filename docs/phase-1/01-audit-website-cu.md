# 01 – Audit website cũ satigroup.vn

> Phase 1 – Audit & Architecture · Ngày khảo sát: 20/12/2026 · Phương pháp: tải trực tiếp trang chủ (VI và `?lang=en`), mã nguồn HTML, `app.js`, kiểm tra `robots.txt`, sitemap, `wp-json`, và tìm URL đã được index.
> **Giới hạn:** chưa có quyền truy cập source code, hosting, database hay Google Search Console. Các kết luận dưới đây chỉ dựa trên những gì công khai trên Internet.

## 1. Hiện trạng kỹ thuật

| Hạng mục | Kết quả kiểm tra | Đánh giá |
|---|---|---|
| Kiểu website | Landing page **một trang** (single page), điều hướng bằng anchor `#solutions`, `#portfolio`, `#calculator`, `#contact`, `#commitment`… | Không có trang con → không có URL nội dung nào để SEO |
| Công nghệ | HTML + `style.css` + `app.js` (JavaScript thuần), Font Awesome 6.4 từ CDN. Ngôn ngữ đổi qua tham số `?lang=en` (render phía server) | Không có CMS quản trị nội dung |
| Dấu vết WordPress | Favicon nằm ở `/wp-content/uploads/2025/07/cropped-logoo-*.png`, nhưng `/wp-json/` và `/wp-sitemap.xml` trả về 404 | Có thể từng cài WordPress, hoặc còn thư mục cũ trên hosting. **Cần chủ dự án xác nhận** |
| `robots.txt` | 404 | Thiếu |
| Sitemap XML | 404 | Thiếu |
| URL được Google index | Chỉ trang chủ `https://satigroup.vn/` | Gần như không có tài sản SEO cần bảo toàn → rủi ro mất thứ hạng khi đổi site **thấp** |
| Canonical | Cả bản VI và EN đều canonical về `https://satigroup.vn/` | Bản tiếng Anh bị coi là trùng lặp, không có `hreflang` |
| Open Graph | `og:image` = `assets/hero_bg.png` (đường dẫn tương đối) | Ảnh chia sẻ mạng xã hội có thể không hiển thị |
| Structured data | Không có JSON-LD (Organization, LocalBusiness…) | Thiếu |
| Viewport | `maximum-scale=1.0, user-scalable=no` | Chặn phóng to trên mobile, vi phạm khả năng truy cập (WCAG) |
| Analytics | Không thấy GA4/GTM/Facebook Pixel | Chưa đo lường được chuyển đổi |
| **Form liên hệ** | `app.js` chặn submit, **chỉ giả lập gửi** bằng `setTimeout` rồi báo "gửi thành công". Không có request nào được gửi đi | **Lỗi nghiêm trọng: mọi yêu cầu tư vấn khách đã gửi qua form đều bị mất.** Nên sửa hoặc gỡ form ngay trên site cũ, không cần chờ site mới |
| Công cụ "Ước tính quy mô hạ tầng" | Tính toán phía trình duyệt theo ngưỡng cố định, gợi ý mô hình mạng/DC và SLA (Tier II 99.74%, Tier III 99.98%…) | Nội dung mang tính cam kết kỹ thuật/SLA, cần SatiGroup xác nhận trước khi giữ |

## 2. Nội dung đang có và đề xuất xử lý

| Khối nội dung | Hiện có | Đề xuất cho site mới |
|---|---|---|
| Hero | "Technology Today, Sustainable Tomorrow", 4 trụ cột: Hạ tầng ICT, Trung tâm dữ liệu, Điện nhẹ Smart Building, Nội thất văn phòng | **Giữ thông điệp**, viết lại cho 12 lĩnh vực kinh doanh mới |
| 4 giải pháp + mô tả + tag (Structured Cabling, DC Design & Build, CCTV, NOC/SOC Room…) | VI + EN | **Kế thừa** làm nội dung khởi tạo cho trang Giải pháp (bản VI và EN) |
| Cam kết ESG (Môi trường/Xã hội/Quản trị) và nút "Xem báo cáo ESG" | Nút trỏ về `#solutions`, **không có báo cáo thật** | Giữ phần cam kết dạng định tính. Bỏ nút báo cáo cho đến khi có file báo cáo thật |
| Số liệu: 150+ dự án, 300+ chuyên gia & kỹ sư, 99.982% độ sẵn sàng DC, 1,250+ tCO₂e giảm/năm | Không có nguồn chứng minh | **Không chuyển sang** cho đến khi SatiGroup xác nhận số liệu và căn cứ (đúng theo tài liệu "Danh sách sản phẩm") |
| Dự án tiêu biểu: VNPT Data Center (Hà Nội), Nâng cấp mạng nhà máy (Bình Dương), Tòa nhà văn phòng (TP.HCM), Không gian làm việc hiện đại (Hà Nội) | Chỉ có tên + địa điểm, không có hình, năm, phạm vi | **Chỉ chuyển sang khi** SatiGroup xác nhận là dự án thật, có quyền nêu tên khách hàng (VNPT) và có hình ảnh công trình của chính SatiGroup |
| "Đối tác tin cậy": Cisco, Dell Technologies, Schneider Electric, Huawei, Vertiv, APC, Fortinet, Microsoft | Logo chữ | **Rủi ro pháp lý/thương hiệu.** Tiêu đề "Đối tác" ngụ ý quan hệ đối tác chính thức. Huawei và Microsoft không có trong catalog 300 model. Site mới đổi thành "Thương hiệu chúng tôi cung cấp" và chỉ hiển thị nhãn "Đối tác ủy quyền" khi có giấy chứng nhận |
| Liên hệ | Địa chỉ: *270 Lý Thường Kiệt, Phường 14, Quận 10, TP.HCM* · Hotline 0901.800.118 (Phòng Dự án) · admin@satigroup.vn | Địa chỉ trên site cũ là **địa giới hành chính cũ**. Master Prompt dùng *Phường Diên Hồng, TP.HCM* (sau sắp xếp đơn vị hành chính 2025). Site mới dùng địa chỉ mới, cần xác nhận hotline và email |
| Bản tiếng Anh `?lang=en` | Có, dịch đầy đủ trang chủ | Giữ bản dịch làm nguồn cho giai đoạn EN. Redirect `/?lang=en` → `/en` khi EN được bật |
| Logo | `assets/logo.png`, favicon trong `wp-content/uploads/2025/07/` | Cần file logo gốc dạng vector (SVG/AI) |
| Ảnh minh họa | `ict_infra.png`, `datacenter.png`, `elv_smart.png`, `office_interior.png`, `hero_bg.png` | Cần xác nhận nguồn ảnh. Nếu là ảnh stock/AI thì chỉ dùng làm minh họa giải pháp, **không** dùng như ảnh dự án thật |

## 3. Dữ liệu cần giữ lại (không được làm mất – tiêu chí nghiệm thu #19)

1. Bản sao toàn bộ site cũ (HTML, CSS, JS, `assets/`, `wp-content/uploads/`) lưu trữ trước khi thay thế. Việc này cần quyền hosting.
2. Văn bản VI + EN của 4 giải pháp và phần ESG (đã trích trong tài liệu này).
3. Thông tin liên hệ, logo, favicon.
4. Mọi dữ liệu WordPress cũ nếu còn (database, media). **Cần chủ dự án kiểm tra.**
5. Bất kỳ hộp thư nào đang nhận lead (admin@satigroup.vn) giữ nguyên, không đổi trong quá trình chuyển đổi.

## 4. Kế hoạch redirect 301 (sơ bộ)

Site cũ chỉ có một URL thật, nên bảng redirect rất ngắn:

| URL cũ | URL mới |
|---|---|
| `/` | `/` |
| `/?lang=vi` | `/` |
| `/?lang=en` | `/en` (khi bật EN), trước đó `/` |
| `/assets/*` (ảnh từng chia sẻ) | Giữ file tĩnh hoặc 301 về ảnh tương ứng |
| `/wp-content/uploads/*` | Giữ nguyên file tĩnh (favicon có thể đã được cache) |
| Anchor `#contact`, `#solutions`… | Không redirect được phía server. Trang chủ mới giữ các `id` tương ứng để link cũ vẫn cuộn đúng chỗ |

Bảng redirect được quản lý trong CMS (collection `redirects`), không hard-code.

## 5. Kết luận audit

- Site cũ là trang giới thiệu tĩnh, không có catalog, không có CMS, không có tài sản SEO đáng kể → **thiết kế lại hoàn toàn là đúng**, không có ràng buộc kế thừa kỹ thuật.
- Ưu tiên cao nhất ngay bây giờ, độc lập với dự án: **form liên hệ trên site cũ không gửi đi đâu cả**. Nên thay bằng link `mailto:`/số điện thoại hoặc gỡ form trong lúc chờ site mới.
- Phần lớn công việc "kế thừa" là **xác minh nội dung** (số liệu, dự án, đối tác) chứ không phải chuyển dữ liệu kỹ thuật.
