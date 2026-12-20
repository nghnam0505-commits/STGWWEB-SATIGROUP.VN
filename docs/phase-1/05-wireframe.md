# 05 – Wireframe các trang quan trọng (low-fidelity)

Phong cách: **Enterprise Technology**. Màu: Navy `#0B1F3A` (header, footer, tiêu đề) · Technology Blue `#1565D8` (CTA, link, trạng thái active) · White · Neutral Gray `#F3F5F8` / `#5B6675` (nền khối, chữ phụ). Font hỗ trợ tiếng Việt đầy đủ (Be Vietnam Pro hoặc Inter). Không slider tự chạy, không animation nặng. Mã màu là đề xuất, sẽ chốt trong design system ở Phase 2 khi có logo gốc.

Ký hiệu: `[Nút]` · `( ô nhập )` · `▢` ảnh · `☐` checkbox · `▾` dropdown.

---

## W1. Header & Footer (dùng chung)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ☎ 0901.800.118   ✉ admin@satigroup.vn                          VI | EN (ẩn)  │  ← top bar mảnh
├──────────────────────────────────────────────────────────────────────────────┤
│ [LOGO SatiGroup]  Giới thiệu  Giải pháp▾  Sản phẩm▾  Thương hiệu  Dự án       │
│                   Tài liệu  Tin tức  Liên hệ      (🔍 Tìm model, hãng…)        │
│                                                        [Yêu cầu báo giá]      │
└──────────────────────────────────────────────────────────────────────────────┘
 Mega menu "Sản phẩm": 12 nhóm × 2 cột + 6 hãng nổi bật + link "Xem toàn bộ catalog"
 Mobile: Logo · 🔍 · ☰  → drawer toàn màn hình, nút "Yêu cầu báo giá" cố định đáy

┌──────────────────────────────────────────────────────────────────────────────┐
│ CÔNG TY CỔ PHẦN SATIGROUP    Giải pháp     Sản phẩm      Hỗ trợ              │
│ MST 0318406347               ICT · DC …    12 nhóm …     Yêu cầu báo giá     │
│ 270 Lý Thường Kiệt,                                      Gửi BOQ             │
│ P. Diên Hồng, TP.HCM                                      Tài liệu kỹ thuật   │
│ ☎ … ✉ …                                                                      │
│ © 2026 SatiGroup · Chính sách bảo mật · Điều khoản sử dụng                    │
└──────────────────────────────────────────────────────────────────────────────┘
```

## W2. Trang chủ `/` (thứ tự theo tài liệu "Danh sách sản phẩm", mục 6)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ HERO (nền navy, ảnh công trình thật khi có – tạm thời ảnh minh họa có ghi chú) │
│  Tích hợp hệ thống ICT · Data Center · ELV · M&E · Nội thất văn phòng         │
│  1 câu định vị                                                               │
│  [Khám phá giải pháp]  [Tìm sản phẩm]                                        │
│  ( 🔍 Nhập model, ví dụ RG-ES226GC-P …                         ) ← tìm nhanh  │
├──────────────────────────────────────────────────────────────────────────────┤
│ 2. GIẢI PHÁP CỐT LÕI (6 thẻ, lưới 3×2, mobile 1 cột)                         │
│  ▢ ICT Infrastructure  ▢ Data Center  ▢ ELV & Security                       │
│  ▢ M&E                 ▢ Smart Office ▢ Office Interior     [Xem 12 giải pháp]│
├──────────────────────────────────────────────────────────────────────────────┤
│ 3. DANH MỤC SẢN PHẨM NỔI BẬT (12 icon nhóm, cuộn ngang trên mobile)           │
├──────────────────────────────────────────────────────────────────────────────┤
│ 4. THƯƠNG HIỆU CÔNG NGHỆ – "Thương hiệu chúng tôi cung cấp" (logo xám)        │
│    (không dùng chữ "Đối tác" trừ hãng có chứng nhận)                          │
├──────────────────────────────────────────────────────────────────────────────┤
│ 5. DỰ ÁN TIÊU BIỂU (3 thẻ – chỉ dự án đã xác minh; ẩn cả khối nếu chưa có)    │
├──────────────────────────────────────────────────────────────────────────────┤
│ 6. QUY TRÌNH TRIỂN KHAI: Khảo sát → Thiết kế → Cung cấp → Thi công → Bàn giao │
├──────────────────────────────────────────────────────────────────────────────┤
│ 7. NĂNG LỰC & CHỨNG NHẬN (chỉ số liệu đã xác nhận; ẩn nếu chưa có)            │
├──────────────────────────────────────────────────────────────────────────────┤
│ 8. TIN TỨC KỸ THUẬT (3 bài mới nhất)                                         │
├──────────────────────────────────────────────────────────────────────────────┤
│ 9. FORM TƯ VẤN NHANH: (Họ tên) (Điện thoại) (Email) (Nhu cầu ▾) (Nội dung)   │
│    [Gửi yêu cầu]   hoặc   [Gửi BOQ dự án →]                                  │
└──────────────────────────────────────────────────────────────────────────────┘
```

## W3. Danh mục / Catalog `/danh-muc/network-wifi`

```
Trang chủ › Sản phẩm › Network & Wi-Fi                                   ← breadcrumb
┌────────────────────┬─────────────────────────────────────────────────────────┐
│ BỘ LỌC             │ Network & Wi-Fi  ·  35 sản phẩm                          │
│ (đổi theo danh mục)│ Mô tả ngắn danh mục (SEO)                                 │
│                    │ Danh mục con: [Switch] [Wi-Fi AP] [Router] [Firewall]   │
│ Thương hiệu        │ ─────────────────────────────────────────────────────── │
│ ☐ Ruijie (13)      │ Đang lọc: Ruijie ✕  PoE ✕            Sắp xếp: [Mới nhất▾]│
│ ☐ Cisco (8)        │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│ ☐ Aruba (6) …      │ │ ▢ ảnh    │ │ ▢        │ │ ▢        │ │ ▢        │     │
│ Số cổng            │ │ RUIJIE   │ │ CISCO    │ │          │ │          │     │
│ ☐ 8 ☐ 24 ☐ 48      │ │RG-ES226GC│ │CBS350-24P│ │ …        │ │ …        │     │
│ PoE                │ │24 cổng·PoE│ │          │ │          │ │          │     │
│ ☐ 802.3af ☐ at ☐ bt│ │Liên hệ giá│ │12.500.000đ│ │          │ │          │     │
│ Layer              │ │[Báo giá]☐So sánh│      │ │          │ │          │     │
│ ☐ L2 ☐ L2+ ☐ L3    │ └──────────┘ └──────────┘ └──────────┘ └──────────┘     │
│ Giá                │                                                         │
│ ☐ Có giá công khai │            ‹ 1  2  3 ›   (24 SP/trang, phân trang server)│
│ ☐ Liên hệ báo giá  │                                                         │
│ [Xóa bộ lọc]       │ Trạng thái: đang tải = skeleton · rỗng = "Không có sản   │
│                    │ phẩm phù hợp – [Xóa bộ lọc] hoặc [Gửi yêu cầu tư vấn]"   │
└────────────────────┴─────────────────────────────────────────────────────────┘
 Mobile: nút [Bộ lọc (2)] mở bottom-sheet · lưới 2 cột · thanh "So sánh (2/4)" nổi đáy
```

## W4. Chi tiết sản phẩm `/san-pham/ruijie-rg-es226gc-p`

```
Trang chủ › Sản phẩm › Network & Wi-Fi › Switch › Ruijie RG-ES226GC-P
┌──────────────────────────────┬───────────────────────────────────────────────┐
│ ▢ Ảnh chính (zoom)           │ [Logo Ruijie]                                  │
│ ▢ ▢ ▢ ▢  gallery             │ Switch Ruijie RG-ES226GC-P              (H1)   │
│                              │ Model: RG-ES226GC-P · P/N: … · Mã SP: SATI-NET-0003 │
│                              │ Danh mục: Switch PoE                           │
│                              │ Mô tả ngắn (3–4 dòng)                          │
│                              │ ┌───────────────────────────────────────────┐ │
│                              │ │ Giá: Liên hệ báo giá  (hoặc 12.500.000 đ   │ │
│                              │ │      đã gồm VAT – chỉ khi có giá public)   │ │
│                              │ │ Biến thể: [▾ chọn cấu hình]  SL: ( 1 )     │ │
│                              │ │ [Yêu cầu báo giá]  [Liên hệ tư vấn]        │ │
│                              │ │ [⬇ Tải datasheet]  ☐ So sánh               │ │
│                              │ └───────────────────────────────────────────┘ │
│                              │ Bảo hành: … (chỉ khi đã xác minh)              │
├──────────────────────────────┴───────────────────────────────────────────────┤
│ Tabs: [Thông số kỹ thuật] [Mô tả] [Ứng dụng] [Tài liệu] [Biến thể]            │
│ ┌──────────────────────────────┬───────────────────────────────────────────┐ │
│ │ Hiệu năng                    │                                           │ │
│ │  Số cổng                     │ 24 × 1G RJ45 + 2 × 1G SFP                 │ │
│ │  PoE                         │ 802.3af/at · 370 W                        │ │
│ │ Quản lý                      │ Cloud                                      │ │
│ └──────────────────────────────┴───────────────────────────────────────────┘ │
│ Nguồn thông số: datasheet hãng (link)                                        │
├──────────────────────────────────────────────────────────────────────────────┤
│ Giải pháp liên quan: ▢ Network & Wi-Fi  ▢ ICT Infrastructure                 │
│ Sản phẩm liên quan / phụ kiện: 4 thẻ                                         │
│ Khối CTA: "Cần cấu hình cho dự án? [Gửi BOQ]"                                │
└──────────────────────────────────────────────────────────────────────────────┘
 Mobile: thanh đáy cố định [Báo giá] [Gọi ngay]
```

## W5. Chi tiết thương hiệu `/thuong-hieu/falco`

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [LOGO]  Falco                                     Website chính thức ↗       │
│ Mô tả hãng · Nhãn quan hệ: (không hiển thị gì nếu partner_status = none)     │
├──────────────────────────────────────────────────────────────────────────────┤
│ Nhóm sản phẩm: [Access Control (7)]                                          │
│ Danh sách model (lưới thẻ như W3, có phân trang)                              │
│ Tài liệu thương hiệu: catalogue, chứng chỉ (PDF)                             │
│ [Yêu cầu báo giá sản phẩm Falco]                                             │
└──────────────────────────────────────────────────────────────────────────────┘
```

## W6. Chi tiết giải pháp `/giai-phap/data-center`

```
Hero ngắn: tên giải pháp + mô tả + [Đặt lịch khảo sát]
├ Tổng quan / bài toán khách hàng
├ Phạm vi công việc (danh sách hạng mục)
├ Kiến trúc hệ thống (sơ đồ ảnh/SVG + chú thích)
├ Thiết bị đề xuất (nhóm theo vai trò: Core / Tùy chọn) → thẻ sản phẩm
├ Quy trình triển khai (timeline 5–7 bước)
├ Dự án tham khảo (chỉ dự án đã xác minh)
└ Form tư vấn (giải pháp được điền sẵn)
```

## W7. Yêu cầu báo giá `/yeu-cau-bao-gia` và Gửi BOQ `/gui-boq`

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Yêu cầu báo giá                       Bước 1/2: Sản phẩm  ·  Bước 2/2: Liên hệ │
│ ─ Sản phẩm/model ───────────────────────────────────────────────────────────  │
│ ( 🔍 Nhập model… autocomplete )          SL ( 1 )  Đơn vị (cái▾)  [✕]        │
│ ( Ruijie RG-ES226GC-P  ✓ trong catalog ) SL ( 10 )                [✕]        │
│ ( Model khác không có trong catalog… )   SL ( 2 )                 [✕]        │
│ [+ Thêm dòng]                                                                │
│ ─ Thông tin liên hệ ────────────────────────────────────────────────────────  │
│ (Họ tên*) (Công ty) (Điện thoại*) (Email*) (Địa điểm triển khai)             │
│ (Nội dung yêu cầu*)                                                          │
│ File đính kèm: [Kéo thả hoặc chọn file]  PDF XLSX XLS DOCX DWG ZIP ≤ 25 MB   │
│   boq-toa-nha-A.xlsx  2.1 MB  ✓                                              │
│ ☐ Tôi đồng ý Chính sách bảo mật*        [Turnstile]                          │
│ [Gửi yêu cầu]                                                                │
└──────────────────────────────────────────────────────────────────────────────┘
 Sau khi gửi: trang /cam-on hiển thị mã RFQ-2026-000123 + email xác nhận cho khách
 Gửi BOQ: cùng form, file bắt buộc, thêm (Tên dự án) (Hạn nộp báo giá) (Loại công trình▾)
 Lỗi: thông báo cạnh từng ô; file sai định dạng/quá dung lượng báo ngay khi chọn
```

## W8. Admin – Dashboard (Payload, tiếng Việt)

```
┌─────────────┬────────────────────────────────────────────────────────────────┐
│ SatiGroup   │ Tổng quan                                                       │
│ ▸ Tổng quan │ ┌─────────┐┌─────────┐┌─────────┐┌─────────┐                    │
│ Catalog     │ │Tổng SP  ││Đang công││Chờ xác  ││Thương   │                    │
│  Sản phẩm   │ │  300    ││khai  0  ││minh 300 ││hiệu 60  │                    │
│  Biến thể   │ └─────────┘└─────────┘└─────────┘└─────────┘                    │
│  Danh mục   │ ┌─────────┐┌─────────┐┌─────────┐┌─────────┐                    │
│  Thương hiệu│ │Danh mục ││Báo giá  ││Dự án    ││Nội dung │                    │
│  Thông số   │ │  12+    ││mới  5   ││  4      ││chờ duyệt│                    │
│  Giá        │ └─────────┘└─────────┘└─────────┘└─────────┘                    │
│ Nội dung    │ Yêu cầu báo giá mới nhất (bảng 10 dòng: mã, khách, nguồn,       │
│  Giải pháp  │   trạng thái, người phụ trách, [Phân công])                      │
│  Dự án      │ Sản phẩm chờ xác minh theo nhóm (thanh tiến độ 12 nhóm)          │
│  Tin tức    │ Hoạt động gần đây (từ audit log)                                │
│  Trang      │                                                                 │
│ Kinh doanh  │                                                                 │
│  Báo giá    │                                                                 │
│ Hệ thống    │                                                                 │
│  Import/Export, Người dùng, Nhật ký, SEO, Redirect                          │
└─────────────┴────────────────────────────────────────────────────────────────┘
```

## W9. Admin – Import Excel (màn hình preview)

```
Import sản phẩm · Batch #2026-12-21-001 · file catalog-v2.xlsx
Tổng 300 dòng: ✓ 280 tạo mới · ✎ 12 cập nhật · ⚠ 3 đụng bản ghi VERIFIED · ✕ 5 lỗi
┌─────┬───────────────┬────────┬─────────────────────┬────────────────────────────┐
│Dòng │ Model         │ Hãng   │ Hành động           │ Chi tiết                   │
│ 14  │ CBS350-24T-4G │ Cisco  │ ✓ Tạo mới           │                            │
│ 37  │ PowerEdge R360│ Dell   │ ✎ Cập nhật          │ short_description: … → …   │
│ 88  │ SRT2200XLI    │ APC    │ ⚠ Verified – bỏ qua │ ☐ Tôi xác nhận ghi đè       │
│ 120 │ (trống)       │ Dahua  │ ✕ Lỗi               │ Thiếu manufacturer_model    │
│ 205 │ LC1D          │ Schneider│ ✕ Lỗi             │ Trùng với dòng 198          │
└─────┴───────────────┴────────┴─────────────────────┴────────────────────────────┘
[Tải báo cáo lỗi .xlsx]   [Hủy]   [Xác nhận import 292 dòng]
Lịch sử batch: … [Rollback]
```
