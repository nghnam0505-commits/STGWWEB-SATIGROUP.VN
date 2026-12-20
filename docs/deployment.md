# Hướng dẫn triển khai (staging / production)

Máy chủ: VPS PA Vietnam · Ubuntu 24.04 · 5 vCPU / 6,5 GB RAM / 80 GB SSD.
Mô hình: Docker Compose gồm `app` (Next.js + Payload), `postgres`, `s3` (RustFS, S3-compatible), `nginx` (HTTPS), `certbot`.

> **Bảo mật:** không gửi mật khẩu root qua chat/email. Đăng nhập máy chủ bằng **SSH key**, tắt đăng nhập bằng mật khẩu sau khi đã thêm key.

## 0. Cách nhanh: script cài staging (khuyến nghị)

Sau khi tạo bản ghi DNS `staging.satigroup.vn` → IP VPS, đăng nhập VPS và chạy:

```bash
curl -fsSL https://raw.githubusercontent.com/nghnam0505-commits/STGWWEB-SATIGROUP.VN/main/scripts/install-staging.sh -o install.sh
sudo bash install.sh staging.satigroup.vn
```

Script làm toàn bộ các mục 1, 3, 4, 5, 7 bên dưới: tường lửa, swap, Docker, lấy mã nguồn, sinh `.env` với mật khẩu ngẫu nhiên, Basic Auth, chứng chỉ HTTPS, build/khởi động, tạo bucket, nạp 300 sản phẩm + nội dung mẫu, cron sao lưu. Chạy lại an toàn. Không tắt đăng nhập bằng mật khẩu (làm thủ công ở mục 1 sau khi đã có SSH key).

Seed/migrate thủ công: `docker compose -f docker-compose.prod.yml --profile tools run --rm tools pnpm seed:content`.

### 0b. Máy chủ đã dùng Cloudflare Tunnel (VPS hiện tại, chạy chung với PMS)

VPS 103.1.237.59 đang chạy ứng dụng PMS qua `cloudflared`, không mở cổng 80/443. Staging chạy song song, không đụng PMS:

1. Cloudflare DNS: xóa bản ghi A `staging` nếu đã tạo.
2. Cloudflare Zero Trust → Networks → Tunnels → tunnel của PMS → Public Hostname → Add: `staging.satigroup.vn`, Service `HTTP` → `localhost:8081`.
   (Nếu cloudflared dùng file `/etc/cloudflared/config.yml` thay vì cấu hình trên dashboard: thêm rule `hostname: staging.satigroup.vn` / `service: http://localhost:8081` trước rule `http_status:404`, rồi `sudo systemctl restart cloudflared`.)
3. Trên VPS:

```bash
curl -fsSL https://raw.githubusercontent.com/nghnam0505-commits/STGWWEB-SATIGROUP.VN/main/scripts/install-staging.sh -o install.sh
sudo bash install.sh staging.satigroup.vn --tunnel
```

Chế độ `--tunnel`: không kiểm tra bản ghi A, không mở cổng tường lửa, không chạy `apt upgrade`, không xin chứng chỉ Let's Encrypt (Cloudflare lo HTTPS), nginx staging chỉ nghe `127.0.0.1:8081` (đổi bằng `HTTP_PORT=...`). Mọi lệnh compose sau đó thêm `-f docker-compose.tunnel.yml`:

```bash
docker compose -f docker-compose.prod.yml -f docker-compose.tunnel.yml up -d app
```

## 1. Chuẩn bị máy chủ (làm một lần)

```bash
# Đăng nhập
ssh root@<IP_MAY_CHU>

# Tạo user triển khai, không dùng root hằng ngày
adduser deploy && usermod -aG sudo deploy
mkdir -p /home/deploy/.ssh && cp ~/.ssh/authorized_keys /home/deploy/.ssh/ && chown -R deploy:deploy /home/deploy/.ssh

# Tắt đăng nhập SSH bằng mật khẩu và root (sau khi chắc chắn key hoạt động)
sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/; s/^#\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
systemctl restart ssh

# Tường lửa: chỉ mở SSH, HTTP, HTTPS
ufw allow 22/tcp && ufw allow 80/tcp && ufw allow 443/tcp && ufw --force enable

# Cập nhật bảo mật tự động
apt update && apt -y upgrade && apt -y install unattended-upgrades apache2-utils git
dpkg-reconfigure -plow unattended-upgrades

# Docker
curl -fsSL https://get.docker.com | sh
usermod -aG docker deploy

# Swap 4 GB (RAM 6,5 GB, build Next.js cần thêm bộ nhớ)
fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

## 2. DNS

Trỏ bản ghi A tới IP máy chủ:
- Staging: `staging.satigroup.vn` → IP VPS
- Production (Phase 7, chỉ khi chủ dự án đồng ý): `satigroup.vn`, `www.satigroup.vn`

## 3. Lấy mã nguồn và cấu hình

```bash
sudo mkdir -p /opt/satigroup && sudo chown deploy:deploy /opt/satigroup
cd /opt/satigroup
git clone https://github.com/nghnam0505-commits/STGWWEB-SATIGROUP.VN.git .
cp .env.example .env
```

Sửa `.env` (dùng `openssl rand -hex 32` để sinh khóa):

```dotenv
NODE_ENV=production
DATABASE_URL=postgres://satigroup:<MAT_KHAU_DB>@postgres:5432/satigroup
POSTGRES_PASSWORD=<MAT_KHAU_DB>
PAYLOAD_SECRET=<openssl rand -hex 32>
NEXT_PUBLIC_SERVER_URL=https://staging.satigroup.vn
SERVER_NAME=staging.satigroup.vn

S3_ENDPOINT=http://s3:9000
S3_ACCESS_KEY_ID=<tự đặt>
S3_SECRET_ACCESS_KEY=<openssl rand -hex 24>
S3_BUCKET_PUBLIC=public-media
S3_BUCKET_PRIVATE=private-files
S3_FORCE_PATH_STYLE=true

SMTP_HOST=<máy chủ SMTP doanh nghiệp>
SMTP_PORT=587
SMTP_USER=<...>
SMTP_PASS=<...>
EMAIL_FROM_ADDRESS=no-reply@satigroup.vn

# Staging: giữ Basic Auth và chặn index
BASIC_AUTH=Staging SatiGroup
ALLOW_INDEXING=false
```

Tạo tài khoản Basic Auth cho staging:

```bash
htpasswd -c docker/nginx/basic-auth.htpasswd satigroup
```

## 4. Chứng chỉ HTTPS lần đầu

```bash
docker run --rm -p 80:80 \
  -v satigroup_letsencrypt:/etc/letsencrypt \
  certbot/certbot certonly --standalone -d staging.satigroup.vn \
  --agree-tos -m admin@satigroup.vn --no-eff-email
```

Sau đó container `certbot` tự gia hạn mỗi 12 giờ.

## 5. Khởi động

```bash
docker compose -f docker-compose.prod.yml up -d --build
# Tạo bucket lưu trữ
docker compose -f docker-compose.prod.yml run --rm --entrypoint sh app -c "true"   # kiểm tra app build được
docker run --rm --network satigroup_default -e AWS_ACCESS_KEY_ID=$S3_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY=$S3_SECRET_ACCESS_KEY \
  amazon/aws-cli --endpoint-url http://s3:9000 s3 mb s3://public-media
docker run --rm --network satigroup_default -e AWS_ACCESS_KEY_ID=$S3_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY=$S3_SECRET_ACCESS_KEY \
  amazon/aws-cli --endpoint-url http://s3:9000 s3 mb s3://private-files
```

Migration database chạy tự động khi `app` khởi động. Mở `https://staging.satigroup.vn/admin` → màn hình tạo tài khoản đầu tiên. **Tài khoản đầu tiên luôn là Super Admin.**

## 6. Cập nhật phiên bản

```bash
cd /opt/satigroup
git pull
docker compose -f docker-compose.prod.yml up -d --build app
```

## 7. Sao lưu & khôi phục

```bash
# Cron hằng ngày 02:00
crontab -e
0 2 * * * cd /opt/satigroup && ./scripts/backup.sh >> /var/log/satigroup-backup.log 2>&1

# Khôi phục (ghi đè dữ liệu, có hỏi xác nhận)
./scripts/restore.sh /var/backups/satigroup/db-YYYYmmdd-HHMMSS.dump /var/backups/satigroup/s3-YYYYmmdd-HHMMSS.tar.gz
```

Bản sao lưu phải được đồng bộ ra **ngoài máy chủ** (ví dụ `rclone` sang Google Drive/S3 khác). Phase 6 sẽ tự động hóa bước này và diễn tập khôi phục.

## 8. Kiểm tra nhanh sau triển khai

- `https://<domain>/` trả 200, có Basic Auth trên staging.
- `https://<domain>/admin` đăng nhập được.
- `docker compose -f docker-compose.prod.yml ps` tất cả `Up`.
- `docker compose -f docker-compose.prod.yml logs app --tail 50` không có lỗi.
