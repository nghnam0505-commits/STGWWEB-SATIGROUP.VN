# SatiGroup Web – satigroup.vn

Website doanh nghiệp và catalog thiết bị kỹ thuật của **Công ty Cổ phần SatiGroup** (MST 0318406347).

Stack: Next.js (App Router) · TypeScript · Payload CMS 3 · PostgreSQL · Tailwind CSS · S3-compatible storage · Nginx · Docker.

## Bắt đầu nhanh

```bash
cp .env.example .env && docker compose up -d && pnpm install && pnpm seed && pnpm dev
```

Chi tiết: [`docs/development.md`](docs/development.md) · Triển khai VPS: [`docs/deployment.md`](docs/deployment.md)

## Tài liệu

- Phase 1 – Audit & Architecture: [`docs/phase-1/00-TONG-QUAN-PHASE-1.md`](docs/phase-1/00-TONG-QUAN-PHASE-1.md)
- Lỗi đã biết: [`docs/known-issues.md`](docs/known-issues.md)
- Dữ liệu seed 300 model: [`seed/catalog-300-khoi-tao.csv`](seed/catalog-300-khoi-tao.csv); các đợt mở rộng: mỗi đợt một file `seed/catalog-*.csv` (ví dụ [`catalog-camera-200.csv`](seed/catalog-camera-200.csv)), thông số/ảnh/nội dung ở `seed/enrichment/*.json`

## Trạng thái

| Phase | Nội dung | Trạng thái |
|---|---|---|
| 1 | Audit & Architecture | ✅ Hoàn thành |
| 2 | Foundation | 🔍 Chờ duyệt PR |
| 3 | Product Catalog | ⏳ |
| 4 | Corporate Website | ⏳ |
| 5 | RFQ & BOQ | ⏳ |
| 6 | SEO & Hardening | ⏳ |
| 7 | Data Migration & Go Live | ⏳ |
