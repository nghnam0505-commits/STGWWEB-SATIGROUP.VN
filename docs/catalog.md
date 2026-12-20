# Catalog sản phẩm (Phase 3)

## Quy tắc dữ liệu (bắt buộc, được kiểm tra trong code + test)

| Quy tắc | Nơi thực thi |
|---|---|
| Khách chỉ thấy sản phẩm **Đã xác minh + Công khai** (kể cả qua API, tìm kiếm, gợi ý, so sánh) | `Products.access.read`, `search.ts`, `queries.ts` |
| Không công khai được sản phẩm chưa xác minh | hook `beforeChange` của Products |
| Chỉ vai trò có quyền `verify` (Super Admin, Kỹ thuật) đổi trạng thái xác minh | hook `beforeChange` |
| Một hãng không có 2 sản phẩm cùng model (so sau chuẩn hóa: bỏ dấu, ký tự đặc biệt) | unique index `(brand, modelNormalized)` |
| Chỉ thông số có tick **Đã xác minh** mới hiện trên web và trong bộ lọc | `verifiedSpecs()` |
| Giá phải > 0; web chỉ hiện số khi "Cách hiển thị giá" = Giá công khai và có giá hợp lệ. Không bao giờ hiện "0 đ" | `ProductPrices`, `priceLabel()` |
| Giá vốn chỉ Super Admin tạo/xem | `ProductPrices.access` + hook |
| Tài liệu PDF chỉ công khai khi tick Công khai + Đã xác minh, luôn kèm nguồn hãng | `Documents.access.read` |
| Badge "Đối tác ủy quyền" chỉ hiện khi hãng có giấy chứng nhận đính kèm | `Brands` + trang thương hiệu |

Mã sản phẩm tự sinh: `SATI-{mã nhóm}-{0001}` (NET, SRV, DCR, UPS, CAM, ACS, FIR, AVC, MNE, CAB, INT, OFF).

## Quy trình đưa một sản phẩm lên web

1. Kỹ thuật mở sản phẩm trong admin (Catalog → Sản phẩm), nhập thông số từ datasheet chính hãng, điền **Nguồn xác minh**, tick **Đã xác minh** từng dòng.
2. Tải PDF datasheet vào **Tài liệu** (ghi nguồn URL của hãng), tick Công khai + Đã xác minh, gắn vào sản phẩm.
3. Ảnh: chỉ dùng ảnh đúng model, ghi nguồn ảnh.
4. Đổi **Trạng thái xác minh** → Đã xác minh (vai trò Kỹ thuật/Super Admin).
5. Product Manager đổi **Trạng thái xuất bản** → Công khai, hoặc dùng **Công khai hàng loạt** ở đầu danh sách sản phẩm:
   - *Công khai đã chọn*: tick các dòng rồi bấm. Sản phẩm chưa xác minh bị bỏ qua và liệt kê lý do.
   - *Gỡ công khai đã chọn*: đưa về Nháp (ẩn khỏi web).
   - *Công khai tất cả SP đã xác minh*: công khai mọi sản phẩm đã xác minh đang ở Nháp.
   - Chỉ Super Admin và Product Manager thấy thanh này. Mỗi thay đổi được ghi nhật ký.

## Trang công khai

| URL | Nội dung |
|---|---|
| `/san-pham` | Tìm kiếm + danh mục + toàn bộ sản phẩm công khai |
| `/danh-muc/[slug]` | Sản phẩm theo danh mục, bộ lọc động theo bộ thông số của danh mục |
| `/san-pham/[slug]` | Chi tiết: ảnh, thông số đã xác minh, giá / "Liên hệ báo giá", tài liệu, liên quan, schema Product |
| `/thuong-hieu`, `/thuong-hieu/[slug]` | Danh sách hãng, sản phẩm theo hãng |
| `/so-sanh?sp=a,b,c` | So sánh tối đa 4 sản phẩm (chọn bằng nút "+ So sánh") |
| `GET /api/products/suggest?q=` | Gợi ý nhanh cho ô tìm kiếm |

URL có bộ lọc (`?f.<mã>=…`, `?hang=…`, `?q=…`, `?sort=…`) được đặt `noindex`.

Tìm kiếm: không phân biệt dấu/hoa thường, khớp một phần model (`es226` → `RG-ES226GC-P`), khớp P/N biến thể, chịu lỗi gõ nhẹ (pg_trgm). Thứ tự: khớp đúng model → bắt đầu bằng → chứa → tên/hãng → gần đúng.

## Import / Export Excel

Admin → menu trái **⇅ Import / Export Excel** (`/admin/import-excel`). Quyền: Super Admin, Product Manager.

1. **Tải file mẫu**: sheet `SanPham` (cột nhập), `HuongDan`, `ThongSo` (mã thông số + giá trị cho phép).
2. Chọn file `.xlsx`/`.csv` → **Xem trước**: từng dòng được phân loại Thêm mới / Cập nhật / Không đổi / Bỏ qua (đã xác minh) / Lỗi kèm lý do.
3. **Ghi vào hệ thống**: chỉ cho phép khi không còn dòng lỗi; ghi trong 1 transaction (lỗi → không ghi gì).
4. **Rollback** trong Lịch sử import: xóa sản phẩm/giá lô đã tạo, khôi phục dữ liệu cũ của sản phẩm đã cập nhật.

An toàn:
- Dòng khớp theo `product_code`, nếu trống thì theo hãng + model chuẩn hóa. Trùng trong cùng file → lỗi.
- Không đổi model/hãng qua import. Hãng và danh mục phải có sẵn.
- Import **không** đổi trạng thái xác minh/công khai; sản phẩm mới luôn "Chờ xác minh" + "Nháp"; thông số nhập luôn "chưa xác minh".
- Sản phẩm đã xác minh bị bỏ qua, trừ khi tick "Cho phép ghi đè sản phẩm đã xác minh".
- Cột `public_price_vnd` cần quyền nhập giá, phải > 0.
- Giới hạn 5MB / 2.000 dòng mỗi lần.

**Export** (`/api/products/export`): cùng định dạng với file mẫu, sửa rồi import lại được. Giá vốn không bao giờ được xuất.
