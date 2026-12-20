# SatiGroup – Phase 1: Audit & Architecture · Tổng quan

> Website mới satigroup.vn · Next.js + TypeScript + Payload CMS + PostgreSQL · Ngày 20/12/2026
> Trạng thái: **chờ chủ dự án duyệt**. Chưa viết code, chưa xóa hay thay đổi gì trên website cũ, chưa triển khai production.

## Bộ tài liệu

| File | Nội dung | Đầu việc Master Prompt (mục 22) |
|---|---|---|
| [01-audit-website-cu.md](01-audit-website-cu.md) | Hiện trạng site cũ, nội dung cần giữ, redirect | 1, 2 |
| [02-kien-truc-he-thong.md](02-kien-truc-he-thong.md) | Stack, sơ đồ, thư mục, render, i18n, bảo mật, backup, mở rộng | 3 |
| [03-sitemap-url-seo.md](03-sitemap-url-seo.md) | Sitemap 20 trang, URL, chống URL rác, SEO | 4 |
| [04-database-erd-cms.md](04-database-erd-cms.md) | ERD, collections Payload, thông số động, giá, RBAC, import Excel | 5, 6 |
| [05-wireframe.md](05-wireframe.md) | 9 wireframe: header/footer, trang chủ, danh mục, sản phẩm, thương hiệu, giải pháp, RFQ/BOQ, dashboard, import | 7 |
| [06-ke-hoach-phase-nghiem-thu.md](06-ke-hoach-phase-nghiem-thu.md) | Phase 2–7, tiêu chí nghiệm thu từng phase, bảng 20 tiêu chí tổng | 8 |
| [seed/catalog-300-khoi-tao.csv](../../seed/catalog-300-khoi-tao.csv) | 300 model chuẩn hóa từ "Danh sách sản phẩm.docx" làm dữ liệu seed | – |

## Tóm tắt kết quả chính

1. **Site cũ là landing page một trang**, không CMS, không robots/sitemap, Google chỉ index trang chủ. Thiết kế lại hoàn toàn không làm mất tài sản SEO đáng kể.
2. **Lỗi khẩn cấp trên site cũ:** form "Đăng ký tư vấn kỹ thuật" **chỉ giả lập gửi** (JavaScript `setTimeout` rồi báo thành công). Mọi yêu cầu khách đã gửi qua form đều không đến được SatiGroup. Nên thay bằng số điện thoại/email hoặc gỡ form ngay, không cần chờ site mới.
3. Site cũ có số liệu (150+ dự án, 300+ kỹ sư, 99.982% uptime DC, 1,250+ tCO₂e), dự án (VNPT Data Center…) và khối "Đối tác tin cậy" (Cisco, Dell, Huawei, Microsoft…) **chưa có căn cứ**. Site mới chỉ đưa lên khi được xác nhận.
4. **Giữ nguyên stack đã chốt**, không đổi công nghệ. Payload 3 chạy bên trong Next.js nên chỉ có một ứng dụng để deploy (Docker Compose: app + Postgres + Nginx + S3/MinIO + backup).
5. **Database:** UUID, tách `manufacturer_model` / `manufacturer_part_number` / `internal_sku` / `product_code`, chống trùng bằng ràng buộc UNIQUE trên model chuẩn hóa theo hãng, thông số động dạng dòng có kiểu theo bộ thông số của danh mục, giá tách 4 loại với giá vốn được bảo vệ ở cấp trường.
6. **Quy tắc công khai:** sản phẩm chỉ lên website khi vừa `published` vừa `verified`. Giá chỉ hiển thị khi có giá public > 0, ngược lại là "Liên hệ báo giá".
7. **Catalog seed:** đã chuẩn hóa đủ **300 model / 12 nhóm / 60 thương hiệu**, không trùng, tất cả `pending_verification`. 7 sản phẩm Falco được ưu tiên.

## Phát hiện về dữ liệu đầu vào

| # | Phát hiện | Xử lý đề xuất |
|---|---|---|
| D1 | Bảng phân bổ trong "Danh sách sản phẩm.docx" ghi nhóm 12 = **20**, tổng cộng thực tế chỉ ra 290. Danh sách chi tiết (STT 271–300) và Master Prompt đều là **30** | Dùng 30 (tổng 300). File seed đã theo con số này |
| D2 | **76/300 dòng** là dòng sản phẩm/series, chưa phải mã đặt hàng (M&E: Acti9 iC60N, Compact NSX…; cáp: Cat6 U/UTP…; nội thất: Aeron, BEKANT…; rack/PDU: NetShelter SX 42U, Geist PDU…) | Đánh dấu `model_kind = family_or_series` (gợi ý tự động, cần người kiểm lại). Giữ nguyên tên gốc, không tự thêm hậu tố. Khi xác minh sẽ tạo biến thể với P/N thật |
| D3 | Tên hãng không thống nhất: "Schneider" (nhóm M&E) và "Schneider Electric" (nhóm DC) | Gộp thành một thương hiệu "Schneider Electric", giữ cột `brand_raw` để truy vết. APC giữ là thương hiệu riêng |
| D4 | Một số mục trùng chức năng giữa các nhóm: "Vertiv Liebert GXT5" (nhóm DC) là dòng của các model GXT5-xxx (nhóm UPS); "Eaton 9PX EBM" là module pin, đang nằm trong nhóm Rack & PDU | Giữ đúng vị trí theo danh sách gốc, gắn thêm danh mục phụ khi xác minh (sản phẩm hỗ trợ nhiều danh mục) |
| D5 | Falco được ghi là "danh mục tồn kho SatiGroup" | Seed với `stock_status = owner_declared_stock`. Chỉ hiện nhãn "Có sẵn tại SatiGroup" sau khi được xác nhận (câu hỏi Q5) |
| D6 | Địa chỉ site cũ "Phường 14, Quận 10" ≠ Master Prompt "Phường Diên Hồng" | Dùng địa chỉ mới theo Master Prompt |

## Câu hỏi mở cần chủ dự án trả lời trước/trong Phase 2

| # | Câu hỏi | Ảnh hưởng | Đề xuất mặc định nếu chưa có trả lời |
|---|---|---|---|
| Q1 | Có quyền truy cập hosting/source site cũ không? Có WordPress cũ còn dữ liệu không (thấy dấu vết `/wp-content/uploads/2025/07/`)? | Sao lưu và giữ dữ liệu cũ (tiêu chí #19) | Sao lưu bản công khai bằng crawler trước go-live |
| Q2 | Số liệu 150+ dự án, 300+ kỹ sư, 99.982%, 1,250+ tCO₂e có căn cứ không? | Khối Năng lực trang chủ | Không đưa lên |
| Q3 | 4 dự án trên site cũ có thật không? Có được nêu tên VNPT không? Có ảnh công trình của SatiGroup không? | Trang Dự án | Không đưa lên cho đến khi có xác nhận |
| Q4 | SatiGroup có giấy chứng nhận đối tác/đại lý với hãng nào? | Nhãn "Đối tác ủy quyền" trên trang thương hiệu | Không hiển thị nhãn đối tác với bất kỳ hãng nào |
| Q5 | Xác nhận 7 mã Falco đang có hàng thật tại SatiGroup để hiển thị nhãn "Có sẵn"? | Trang sản phẩm Falco | Hiển thị "Liên hệ" như các sản phẩm khác |
| Q6 | Hotline 0901.800.118 và admin@satigroup.vn có tiếp tục dùng? Email nào nhận thông báo RFQ? | Footer, email RFQ | Giữ nguyên, RFQ gửi về admin@satigroup.vn |
| Q7 | Hosting: VPS ở Việt Nam hay cloud quốc tế? Dùng S3 của nhà cung cấp nào (tự host MinIO, Cloudflare R2, AWS, Viettel/FPT/VNG)? Dịch vụ email? | Phase 2 staging | VPS 4 vCPU / 8 GB RAM / 160 GB SSD + MinIO tự host + SMTP doanh nghiệp, backup sang kho S3 bên ngoài |
| Q8 | Có file logo gốc (SVG/AI) và bộ nhận diện thương hiệu không? | Design system | Dựng theo logo hiện có, đổi khi có file gốc |
| Q9 | Sản phẩm `pending_verification` ẩn hoàn toàn khỏi website, hay hiện dạng tối thiểu (hãng + model + "Liên hệ", không thông số/ảnh)? | Khi mở site, nếu ẩn hoàn toàn thì catalog chỉ có các sản phẩm đã xác minh kịp | **Ẩn hoàn toàn** (đúng tiêu chí #18). Phase 7 dành thời gian xác minh theo lô, ưu tiên Falco và nhóm chủ lực |
| Q10 | Tài khoản đại lý để xem giá sỉ có cần ngay khi ra mắt không? | Thêm collection `customers` + đăng nhập phía khách | Chưa làm ở bản ra mắt; database đã sẵn loại giá `wholesale` |
| Q11 | Datasheet: lưu bản PDF của hãng trên site hay chỉ dẫn link về trang hãng? | Bản quyền tài liệu | Lưu PDF chính thức của hãng kèm ghi nguồn; không tự tạo datasheet |
| Q12 | Repo GitHub cho dự án: tạo mới dưới tài khoản nào, private? | Bắt đầu Phase 2 | Repo private `satigroup-web` dưới tài khoản của chủ dự án |

## Bước tiếp theo

Sau khi chủ dự án duyệt bộ tài liệu này (và trả lời các câu hỏi Q1–Q12, ít nhất Q7, Q9, Q12), bắt đầu **Phase 2 – Foundation**: tạo repo, chuyển bộ tài liệu này vào `docs/`, dựng nền tảng theo tài liệu 06.
