# 04 – Thiết kế database, ERD và collections CMS

## 1. Nguyên tắc chung

| Nguyên tắc | Áp dụng |
|---|---|
| ID ổn định | `id UUID` (Payload `idType: 'uuid'`) cho mọi bảng. Mã nội bộ đọc được (`product_code`, `rfq_code`) là trường riêng, duy nhất |
| Trường hệ thống | Mọi collection có `created_at`, `updated_at` (Payload tự có) + `created_by`, `updated_by` (hook `beforeChange` gán từ `req.user`) |
| Trạng thái xuất bản | `publish_status`: `draft` · `published` · `archived` (dùng Payload Drafts/Versions cho nội dung có trang) |
| Trạng thái xác minh (sản phẩm) | `verification_status`: `pending_verification` · `verified` · `rejected` · `discontinued` |
| Quy tắc hiển thị public | Sản phẩm chỉ hiển thị khi `publish_status = published` **VÀ** `verification_status = verified`. Hook chặn chuyển sang `published` nếu chưa `verified`. Thông số, tài liệu, hình ảnh có cờ `verified` riêng, chỉ phần đã xác minh mới ra website |
| Manufacturer model ≠ SKU nội bộ | `products.manufacturer_model` (giữ nguyên chuỗi chủ dự án cung cấp) · `product_variants.manufacturer_part_number` (mã đặt hàng hãng, để trống cho đến khi xác minh) · `product_variants.internal_sku` (mã SatiGroup) · `products.product_code` (vd. `SATI-NET-0001`) |
| Chống trùng mã | Cột chuẩn hóa `model_normalized = lower(regexp_replace(model, '[^a-zA-Z0-9]', '', 'g'))`. Ràng buộc **UNIQUE (brand_id, model_normalized)** trên products, **UNIQUE (brand_id, mpn_normalized)** trên variants (khi không null), **UNIQUE internal_sku**. Import và form admin cảnh báo trùng trước khi lưu |
| Không gộp thông số vào 1 trường text | Thông số lưu dạng dòng (EAV có kiểu): mỗi dòng = 1 định nghĩa thông số + giá trị có kiểu |
| Xóa | Sản phẩm, thương hiệu, danh mục **không xóa cứng** khi đã có liên kết → chuyển `archived`. Chỉ Super Admin xóa cứng bản nháp chưa liên kết |

## 2. ERD

```mermaid
erDiagram
  CATEGORIES ||--o{ CATEGORIES : "cha - con"
  CATEGORIES ||--o{ CATEGORY_SPEC_DEFINITIONS : "dùng bộ thông số"
  SPECIFICATION_DEFINITIONS ||--o{ CATEGORY_SPEC_DEFINITIONS : ""
  BRANDS ||--o{ PRODUCTS : "sản xuất"
  PRODUCTS ||--o{ PRODUCT_CATEGORIES : ""
  CATEGORIES ||--o{ PRODUCT_CATEGORIES : ""
  PRODUCTS ||--|{ PRODUCT_VARIANTS : "có biến thể"
  PRODUCTS ||--o{ PRODUCT_SPECIFICATIONS : ""
  PRODUCT_VARIANTS ||--o{ PRODUCT_SPECIFICATIONS : "ghi đè theo biến thể"
  SPECIFICATION_DEFINITIONS ||--o{ PRODUCT_SPECIFICATIONS : ""
  PRODUCTS ||--o{ PRODUCT_IMAGES : ""
  MEDIA ||--o{ PRODUCT_IMAGES : ""
  PRODUCTS ||--o{ PRODUCT_DOCUMENTS : ""
  DOCUMENTS ||--o{ PRODUCT_DOCUMENTS : ""
  BRANDS ||--o{ DOCUMENTS : "tài liệu hãng"
  PRODUCT_VARIANTS ||--o{ PRODUCT_PRICES : ""
  PRODUCT_VARIANTS ||--o{ INVENTORY_REFERENCES : ""
  PRODUCTS ||--o{ PRODUCT_RELATIONS : "liên quan / phụ kiện"
  SOLUTIONS ||--o{ SOLUTION_PRODUCTS : ""
  PRODUCTS ||--o{ SOLUTION_PRODUCTS : ""
  PROJECTS ||--o{ PROJECT_IMAGES : ""
  PROJECTS ||--o{ PROJECT_PRODUCTS : ""
  PRODUCTS ||--o{ PROJECT_PRODUCTS : ""
  PROJECTS }o--o{ SOLUTIONS : "giải pháp liên quan"
  RFQ_REQUESTS ||--o{ RFQ_ITEMS : ""
  PRODUCTS ||--o{ RFQ_ITEMS : "có thể null"
  RFQ_REQUESTS ||--o{ RFQ_ATTACHMENTS : ""
  RFQ_REQUESTS ||--o{ RFQ_EVENTS : "lịch sử xử lý"
  USERS ||--o{ RFQ_REQUESTS : "được phân công"
  ROLES ||--o{ USERS : ""
  USERS ||--o{ AUDIT_LOGS : "thực hiện"
  IMPORT_BATCHES ||--o{ IMPORT_ROWS : ""
  USERS ||--o{ IMPORT_BATCHES : ""

  PRODUCTS {
    uuid id PK
    string product_code UK "SATI-NET-0001"
    uuid brand_id FK
    string manufacturer_model "giữ nguyên chuỗi gốc"
    string model_normalized "UNIQUE cùng brand_id"
    string name "localized"
    string slug UK
    uuid primary_category_id FK
    text short_description "localized"
    richtext full_description "localized"
    richtext applications "localized"
    string warranty_text "chỉ khi đã xác minh"
    enum model_kind "model, family_or_series"
    enum verification_status
    enum publish_status
    enum price_display "public, request_quote, project"
    bool is_featured
    bool is_new
    json seo "title, description, canonical, og_image"
    string verification_note
    uuid verified_by FK
    timestamp verified_at
    tsvector search_vector "unaccent"
  }
  PRODUCT_VARIANTS {
    uuid id PK
    uuid product_id FK
    string variant_name "vd. 24 cổng PoE+ 370W"
    string manufacturer_part_number "null đến khi xác minh"
    string mpn_normalized
    string internal_sku UK
    bool is_default
    enum verification_status
    enum lifecycle "active, eol, discontinued"
    int sort_order
  }
  SPECIFICATION_DEFINITIONS {
    uuid id PK
    string key UK "poe_budget_w"
    string label "localized"
    enum data_type "text, number, boolean, enum, multi_enum, range"
    string unit "W, VA, Gbps"
    json options "giá trị cho enum"
    string group_label "Hiệu năng, Nguồn"
    bool filterable
    bool comparable
    bool show_in_card
  }
  CATEGORY_SPEC_DEFINITIONS {
    uuid category_id FK
    uuid spec_definition_id FK
    bool required_for_verified
    int sort_order
  }
  PRODUCT_SPECIFICATIONS {
    uuid id PK
    uuid product_id FK
    uuid variant_id FK "null = áp dụng mọi biến thể"
    uuid spec_definition_id FK
    string value_text
    decimal value_number
    decimal value_number_max "cho range"
    bool value_bool
    json value_options
    string source_url "nguồn xác minh"
    bool verified
  }
  PRODUCT_PRICES {
    uuid id PK
    uuid variant_id FK
    enum price_type "public, project, wholesale, cost"
    decimal amount "luôn > 0"
    string currency "VND"
    bool vat_included
    date valid_from
    date valid_to
    string note
  }
  INVENTORY_REFERENCES {
    uuid id PK
    uuid variant_id FK
    string external_system "manual, misa, odoo"
    string external_id
    enum stock_status "in_stock, on_order, unknown, owner_declared_stock"
    int quantity "nội bộ"
    timestamp synced_at
  }
  RFQ_REQUESTS {
    uuid id PK
    string rfq_code UK "RFQ-2026-000123"
    enum type "quote, boq, consult, contact"
    string source_page
    string customer_name
    string company
    string phone
    string email
    string location
    text message
    enum status "new, assigned, in_progress, quoted, won, lost, spam, closed"
    enum priority
    uuid assigned_to FK
    string ip_hash
    bool consent_privacy
  }
```

## 3. Danh sách collections Payload (ánh xạ bảng logic → triển khai)

Payload với Postgres tạo bảng con thật cho `array` field và bảng `_rels` cho relationship `hasMany`, nên mỗi "bảng" trong yêu cầu đều có bảng vật lý tương ứng. Cách chọn: **collection riêng** khi cần phân quyền riêng, truy vấn độc lập hoặc ràng buộc duy nhất. **Array field** khi dữ liệu là con thuộc sở hữu của bản ghi cha và được sửa cùng màn hình.

| Bảng yêu cầu | Triển khai Payload | Slug collection / field | Ghi chú |
|---|---|---|---|
| Categories | Collection (cây, plugin nested-docs) | `categories` | Nhiều cấp, có `spec_definitions` (array: definition + required + sort) |
| Brands | Collection | `brands` | Logo, mô tả, website chính thức, `partner_status` (`none` mặc định, `reseller`, `authorized` – **bắt buộc có file chứng nhận** mới chọn được `authorized`), SEO |
| Products | Collection, Drafts + Versions | `products` | |
| ProductVariants | Collection | `product-variants` | Join field hiển thị trong form sản phẩm. Mỗi sản phẩm tự tạo 1 biến thể mặc định |
| ProductSpecifications | Array field trên `products` | `products.specifications` → bảng `products_specifications` | UI tự render ô nhập theo bộ thông số của danh mục chính. Có cột `variant` tùy chọn |
| SpecificationDefinitions | Collection | `spec-definitions` | |
| ProductImages | Array field | `products.gallery` (media + is_main + alt + source + rights_verified) | |
| ProductDocuments | Relationship hasMany có sắp xếp | `products.documents` → `documents` | |
| (Documents) | Collection upload | `documents` | Loại: datasheet, catalogue, manual, certificate, drawing, brochure. Ngôn ngữ, `source_url`, `verified`, `is_public`. Dùng cho trang Tài liệu kỹ thuật |
| ProductPrices | Collection | `product-prices` | Truy cập theo vai trò. `cost` chỉ Super Admin + Sales Manager |
| InventoryReferences | Collection | `inventory-references` | Không bao giờ có API public |
| (ProductRelations) | Array field | `products.related` (product + type: related / accessory / replacement) | |
| Solutions | Collection, Drafts | `solutions` | Mô tả, phạm vi, kiến trúc (richtext + sơ đồ), quy trình, CTA form tư vấn |
| SolutionProducts | Array field | `solutions.products` (product + role: core / optional + note) | |
| Projects | Collection, Drafts | `projects` | `client_name_internal`, `client_public` (bool), `client_display_name`, `client_logo` (chỉ khi `client_public`), `location`, `sector`, `year`, `scope`, `results`, `evidence_confirmed` (bool – bắt buộc true mới xuất bản) |
| ProjectImages | Array field | `projects.images` (media + caption + `owned_by_satigroup` bắt buộc true) | |
| ProjectProducts | Array field | `projects.products` (product + quantity tùy chọn) | |
| RFQRequests | Collection | `rfq-requests` | Không có quyền create qua API Payload public; tạo qua route handler có validate + rate limit |
| RFQItems | Array field | `rfq-requests.items` (product?, variant?, free_text_model, quantity, unit, note) | Cho phép model chưa có trong catalog |
| RFQAttachments | Collection upload (bucket private) | `rfq-attachments` | MIME + magic bytes, size, `sha256`, `scan_status` |
| (RFQEvents) | Collection | `rfq-events` | Lịch sử: đổi trạng thái, phân công, ghi chú, email đã gửi. Append-only |
| News | Collection, Drafts | `news` | Tác giả, danh mục tin, ảnh, nội dung, SEO |
| Pages | Collection, Drafts, block builder | `pages` | Giới thiệu, Năng lực, Chính sách, Điều khoản… dựng bằng blocks |
| Users | Collection auth | `users` | Tài khoản quản trị |
| Roles | Collection | `roles` | 6 vai trò cố định (seed). Ma trận quyền định nghĩa **trong code** để review và test được |
| AuditLogs | Collection | `audit-logs` | Append-only: actor, action, collection, doc_id, diff JSON, ip, user_agent |
| SEOSettings | Global | `seo-settings` | Template title/description, OG mặc định, Organization schema, verification codes |
| (Bổ sung) | Global | `site-settings`, `navigation`, `footer` | Thông tin công ty, hotline, menu |
| (Bổ sung) | Collection | `media` | Ảnh public, alt bắt buộc |
| (Bổ sung) | Collection | `redirects` | 301 |
| (Bổ sung) | Collection | `import-batches`, `import-rows` | Preview, commit, rollback import Excel |

## 4. Thông số động theo nhóm sản phẩm (seed ban đầu)

`key` là tiếng Anh snake_case, nhãn hiển thị localized. `F` = filterable, `C` = comparable.

| Nhóm | Định nghĩa thông số (data_type, unit) |
|---|---|
| Switch | number_of_ports (number) F C · port_speed (multi_enum: 1G, 2.5G, 10G, 25G…) F C · poe_standard (multi_enum: 802.3af/at/bt) F C · poe_budget_w (number, W) F C · uplink (text) C · layer (enum: L2, L2+, L3) F C · management (enum: unmanaged, smart, managed, cloud) F C · switching_capacity_gbps (number, Gbps) C |
| Wi-Fi AP / Router / Firewall | wifi_standard (enum) F C · max_throughput (text) C · concurrent_users (number) C · firewall_throughput_gbps (number) C · vpn_throughput (text) C |
| Server | cpu (text) C · cpu_sockets (number) F C · memory (text) C · max_memory_gb (number) C · storage_bays (text) C · raid_controller (text) C · network_interface (text) C · power_supply (text) C · form_factor (enum: tower, 1U, 2U, 4U) F C |
| NAS / Storage | drive_bays (number) F C · max_raw_capacity_tb (number) C · form_factor (enum) F |
| Rack / PDU | rack_units (number, U) F C · dimensions_mm (text) C · max_load_kg (number) C · pdu_type (enum: basic, metered, switched, monitored) F C · outlets (text) C |
| UPS | capacity_va (number, VA) F C · capacity_w (number, W) F C · input_voltage (text) C · output_voltage (text) C · runtime (text) C · topology (enum: offline, line-interactive, online double-conversion) F C · battery_type (text) C · form_factor (enum: tower, rack, rack/tower) F |
| CCTV | resolution_mp (number, MP) F C · lens (text) C · ir_distance_m (number, m) F C · wdr (text) C · compression (multi_enum: H.264, H.265, H.265+) C · protection_rating (multi_enum: IP66, IP67, IK10) F C · audio (bool) F C · storage (text) C · form (enum: bullet, dome, turret, PTZ) F |
| NVR | channels (number) F C · hdd_bays (number) C · poe_ports (number) F C |
| Access Control | authentication_methods (multi_enum: card, fingerprint, face, PIN, QR, mobile) F C · reader_type (text) C · interface (multi_enum: Wiegand, OSDP, RS-485, TCP/IP) F C · number_of_doors (number) F C · user_capacity (number) C · communication_protocol (text) C |
| Fire Alarm / PA / BMS | system_type (enum: conventional, addressable, aspirating) F C · loops (number) C · zones (number) C · power_output_w (number, W) C · certification (multi_enum: EN54, UL, FM) F C |
| Video Conference & AV | camera_resolution (text) C · field_of_view_deg (number) C · zoom (text) C · microphone_pickup_m (number) C · connectivity (multi_enum: USB, HDMI, Wi-Fi, Bluetooth) F C · platform_certification (multi_enum: Teams, Zoom) F C |
| M&E | rated_current_a (number, A) F C · voltage (text) C · number_of_poles (enum: 1P, 1P+N, 2P, 3P, 4P) F C · breaking_capacity_ka (number, kA) F C · protection_curve (enum: B, C, D) F C · mounting_type (enum: DIN rail, fixed, plug-in, withdrawable) F C |
| Cáp & phụ kiện | cable_category (enum: Cat6, Cat6A, OS2, OM3, OM4) F C · shielding (enum: U/UTP, F/UTP, U/FTP, S/FTP) F C · jacket (enum: PVC, LSZH) F C · length_m (number) C · connector (text) C |
| Nội thất | dimensions_mm (text) C · material (text) C · color (text) F · adjustable (bool) F |
| Máy tính / máy in | cpu (text) C · memory (text) C · storage (text) C · display (text) C · print_technology (enum: laser, ink tank, thermal) F C · print_speed_ppm (number) C · connectivity (multi_enum) F C |

Admin (vai trò Technical) thêm định nghĩa mới mà không cần sửa code.

## 5. Quy tắc giá (Pricing engine)

```
hiển thị giá công khai  ⇔  product verified + published
                         ∧ price_display = 'public'
                         ∧ tồn tại product_prices(type='public', amount > 0, đang trong hiệu lực)
ngược lại               ⇒  hiển thị nút "Yêu cầu báo giá" (không bao giờ hiển thị 0 đ)
```

| Loại giá | Ai thấy | Ghi chú |
|---|---|---|
| `public` | Mọi người | Nhập tay, không bao giờ tự sinh. Ràng buộc CHECK `amount > 0` |
| `project` | Sales, Super Admin | Dùng khi báo giá theo BOQ |
| `wholesale` | Sales, Super Admin (sau này: khách đăng nhập quyền đại lý) | |
| `cost` | Super Admin, Sales Manager | Field-level access. Test tự động kiểm tra không xuất hiện trong HTML/API public |

## 6. Ma trận phân quyền (RBAC)

C = tạo, R = xem, U = sửa, D = xóa/archive, P = xuất bản, V = xác minh (đổi `verification_status`).

| Collection | Super Admin | Product Manager | Technical | Sales | Marketing | Viewer |
|---|---|---|---|---|---|---|
| products, variants | CRUDPV | CRUDP | RU + V (thông số, tài liệu) | R | R (sửa SEO) | R |
| categories, brands | CRUD | CRUD | R | R | R (sửa SEO) | R |
| spec-definitions | CRUD | R | CRUD | R | R | R |
| documents, media | CRUD | CRUD | CRUD | R | CRU | R |
| product-prices (public/project/wholesale) | CRUD | CRU (public) | – | CRUD | – | – |
| product-prices (cost) | CRUD | – | – | R (chỉ Sales Manager) | – | – |
| inventory-references | CRUD | R | – | R | – | – |
| solutions | CRUDP | R | CRUP | R | RU | R |
| projects | CRUDP | R | CRU | R | CRUP | R |
| news, pages | CRUDP | R | CRU | R | CRUDP | R |
| rfq-requests, rfq-attachments, rfq-events | CRUD | R | R (khi được phân công) | CRU + export | – | – |
| users, roles | CRUD | – | – | – | – | – |
| audit-logs | R | – | – | – | – | – |
| seo-settings, redirects | CRUD | – | – | – | CRUD | – |
| import / export | ✓ | ✓ | thông số | export RFQ | – | – |

Viewer không thấy giá vốn, tồn kho, thông tin khách hàng trong RFQ.

## 7. Import / Export Excel

**Template chuẩn** (một file `.xlsx`, nhiều sheet): `Products` · `Variants` · `Specifications` (dạng dài: product_code, spec_key, value, unit, source_url) · `Brands` · `Categories` · `Hướng dẫn` (giải thích từng cột, danh sách giá trị hợp lệ).

**Luồng import:**

```
Tải file → Parse (SheetJS/ExcelJS) → Validate từng dòng → PREVIEW
  ├─ dòng hợp lệ: tạo mới / cập nhật (hiện diff trường thay đổi)
  ├─ dòng lỗi: lý do cụ thể (thiếu trường bắt buộc, trùng model, sai enum, hãng chưa tồn tại…)
  └─ dòng đụng bản ghi VERIFIED: mặc định BỎ QUA, chỉ ghi đè khi người dùng tick xác nhận rõ ràng
→ Xác nhận → Ghi trong 1 transaction cho mỗi batch
→ import_batches lưu snapshot "trước" của mọi bản ghi bị đổi
→ Rollback batch: khôi phục snapshot, xóa bản ghi do batch tạo (nếu chưa bị sửa sau đó)
```

- Khóa khớp: `product_code` (ưu tiên) hoặc `(brand, manufacturer_model)` chuẩn hóa.
- Import không bao giờ tự đặt `verification_status = verified`, không tạo giá, không tạo P/N.
- Export: sản phẩm + biến thể + thông số theo bộ lọc, cùng định dạng template để sửa rồi import lại.

**Seed ban đầu:** `seed/catalog-300-khoi-tao.csv` (đã tạo trong Phase 1) gồm 300 dòng, đủ 12 nhóm, 60 thương hiệu, tất cả `pending_verification` / `draft` / `request_quote`. Không có dòng trùng `(brand, model)`. 76 dòng được gợi ý là `family_or_series` (cần chọn mã đặt hàng cụ thể trước khi xác minh). 7 sản phẩm Falco được đánh dấu `priority = high`.
