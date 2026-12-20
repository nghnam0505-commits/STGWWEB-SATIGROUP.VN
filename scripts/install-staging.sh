#!/usr/bin/env bash
# Cài đặt STAGING SatiGroup trên VPS Ubuntu 24.04 mới, chạy bằng root:
#   curl -fsSL https://raw.githubusercontent.com/nghnam0505-commits/STGWWEB-SATIGROUP.VN/main/scripts/install-staging.sh -o install.sh
#   sudo bash install.sh staging.satigroup.vn            # mở cổng 80/443, HTTPS Let's Encrypt
#   sudo bash install.sh staging.satigroup.vn --tunnel   # máy chủ đã dùng Cloudflare Tunnel (không mở cổng,
#                                                        # nginx staging chỉ nghe 127.0.0.1:${HTTP_PORT:-8081})
# Script chạy lại an toàn: bước nào đã xong sẽ bỏ qua. Không đụng tới production.
set -euo pipefail

DOMAIN=${1:-}
MODE=${2:-}
TUNNEL=false
[[ "$MODE" == "--tunnel" ]] && TUNNEL=true
HTTP_PORT=${HTTP_PORT:-8081}
REPO=https://github.com/nghnam0505-commits/STGWWEB-SATIGROUP.VN.git
DIR=/opt/satigroup
EMAIL=${LE_EMAIL:-admin@satigroup.vn}
COMPOSE="docker compose -f docker-compose.prod.yml"
$TUNNEL && COMPOSE="$COMPOSE -f docker-compose.tunnel.yml"

[[ $EUID -eq 0 ]] || { echo "Chạy bằng root: sudo bash $0 <ten-mien>"; exit 1; }
[[ -n "$DOMAIN" ]] || { echo "Thiếu tên miền. Ví dụ: sudo bash $0 staging.satigroup.vn"; exit 1; }

step() { echo; echo "==> $*"; }

if $TUNNEL; then
  step "1/8 Chế độ Cloudflare Tunnel: bỏ qua kiểm tra bản ghi A"
  if ss -ltnH "sport = :$HTTP_PORT" | grep -q . && ! docker ps --format '{{.Names}} {{.Ports}}' | grep -q "satigroup.*:$HTTP_PORT->"; then
    echo "Cổng $HTTP_PORT đã có chương trình khác dùng. Chạy lại với HTTP_PORT=<cổng khác>."; exit 1
  fi
else
  step "1/8 Kiểm tra DNS: $DOMAIN phải trỏ về máy chủ này"
  MYIP=$(curl -fsS4 https://api.ipify.org || true)
  DNSIP=$(getent ahostsv4 "$DOMAIN" | awk '{print $1; exit}' || true)
  echo "IP máy chủ: ${MYIP:-?}  |  $DOMAIN → ${DNSIP:-chưa có bản ghi}"
  if [[ -z "$DNSIP" || "$DNSIP" != "$MYIP" ]]; then
    echo "DNS chưa trỏ đúng. Tạo bản ghi A: $DOMAIN → $MYIP rồi chạy lại script (chờ vài phút để DNS cập nhật)."
    exit 1
  fi
fi

step "2/8 Cài gói cần thiết, tường lửa, swap, Docker"
apt-get update -qq
# Chế độ tunnel: máy chủ đang chạy ứng dụng khác → không nâng cấp toàn bộ hệ thống (tránh khởi động lại Docker)
$TUNNEL || DEBIAN_FRONTEND=noninteractive apt-get -y -qq upgrade
DEBIAN_FRONTEND=noninteractive apt-get -y -qq install git ufw apache2-utils unattended-upgrades openssl curl
if ! $TUNNEL; then
  ufw allow 22/tcp >/dev/null && ufw allow 80/tcp >/dev/null && ufw allow 443/tcp >/dev/null && ufw --force enable >/dev/null
fi
if ! swapon --show --noheadings | grep -q .; then
  fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
command -v docker >/dev/null || curl -fsSL https://get.docker.com | sh

step "3/8 Lấy mã nguồn vào $DIR"
if [[ -d $DIR/.git ]]; then git -C $DIR pull --ff-only; else git clone -q $REPO $DIR; fi
cd $DIR

step "4/8 Tạo cấu hình .env (sinh mật khẩu ngẫu nhiên, chỉ lần đầu)"
if [[ ! -f .env ]]; then
  DBPASS=$(openssl rand -hex 16)
  cat > .env <<ENV
NODE_ENV=production
DATABASE_URL=postgres://satigroup:${DBPASS}@postgres:5432/satigroup
POSTGRES_PASSWORD=${DBPASS}
PAYLOAD_SECRET=$(openssl rand -hex 32)
NEXT_PUBLIC_SERVER_URL=https://${DOMAIN}
SERVER_NAME=${DOMAIN}

S3_ENDPOINT=http://s3:9000
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=satigroup$(openssl rand -hex 4)
S3_SECRET_ACCESS_KEY=$(openssl rand -hex 24)
S3_BUCKET_PUBLIC=public-media
S3_BUCKET_PRIVATE=private-files
S3_FORCE_PATH_STYLE=true

# Điền SMTP thật để gửi email yêu cầu báo giá (để trống: email chỉ ghi vào log)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_SECURE=false
EMAIL_FROM_ADDRESS=no-reply@satigroup.vn
EMAIL_FROM_NAME=SatiGroup
RFQ_NOTIFY_EMAIL=admin@satigroup.vn

# Staging: bật Basic Auth, chặn Google index
BASIC_AUTH="Staging SatiGroup"
ALLOW_INDEXING=false

CLAMAV_HOST=
BACKUP_S3_BUCKET=
ENV
  $TUNNEL && echo "HTTP_PORT=${HTTP_PORT}" >> .env
  chmod 600 .env
  echo "Đã tạo $DIR/.env"
else
  echo ".env đã có – giữ nguyên"
fi
set -a; source .env; set +a

step "5/8 Tài khoản Basic Auth cho staging"
if [[ ! -s docker/nginx/basic-auth.htpasswd ]]; then
  STAGING_PASS=$(openssl rand -base64 12 | tr -d '/+=')
  htpasswd -bc docker/nginx/basic-auth.htpasswd satigroup "$STAGING_PASS" 2>/dev/null
  echo "satigroup / $STAGING_PASS" > /root/satigroup-staging-login.txt && chmod 600 /root/satigroup-staging-login.txt
fi

if $TUNNEL; then
  step "6/8 HTTPS do Cloudflare Tunnel đảm nhiệm – bỏ qua Let's Encrypt"
else
  step "6/8 Chứng chỉ HTTPS Let's Encrypt"
  $COMPOSE stop nginx 2>/dev/null || true
  if ! docker run --rm -v satigroup_letsencrypt:/etc/letsencrypt alpine test -d "/etc/letsencrypt/live/$DOMAIN"; then
    docker run --rm -p 80:80 -v satigroup_letsencrypt:/etc/letsencrypt certbot/certbot \
      certonly --standalone -d "$DOMAIN" --agree-tos -m "$EMAIL" --no-eff-email -n
  fi
fi

step "7/8 Build và khởi động (lần đầu mất 5–10 phút)"
$COMPOSE up -d --build postgres s3
# Tạo bucket; S3 (RustFS) cần vài giây để sẵn sàng nên thử lại tới khi bucket tồn tại
aws_s3() {
  docker run --rm --network satigroup_default -e AWS_ACCESS_KEY_ID="$S3_ACCESS_KEY_ID" -e AWS_SECRET_ACCESS_KEY="$S3_SECRET_ACCESS_KEY" \
    -e AWS_DEFAULT_REGION="${S3_REGION:-us-east-1}" amazon/aws-cli --endpoint-url http://s3:9000 "$@"
}
for b in "$S3_BUCKET_PUBLIC" "$S3_BUCKET_PRIVATE"; do
  ok=false
  for _ in $(seq 1 30); do
    if aws_s3 s3api head-bucket --bucket "$b" >/dev/null 2>&1 || aws_s3 s3 mb "s3://$b" >/dev/null 2>&1; then ok=true; break; fi
    sleep 3
  done
  $ok && echo "Bucket $b: OK" || { echo "Không tạo được bucket $b trên S3 – kiểm tra: docker compose logs s3"; exit 1; }
done
if $TUNNEL; then $COMPOSE up -d --build app nginx; else $COMPOSE up -d --build app nginx certbot; fi
echo -n "Chờ website khởi động"
for _ in $(seq 1 60); do
  if $COMPOSE exec -T app wget -qO- http://127.0.0.1:3000/robots.txt >/dev/null 2>&1; then echo " – OK"; break; fi
  echo -n "."; sleep 5
done

step "8/8 Nạp dữ liệu khởi tạo (300 sản phẩm ở trạng thái chờ xác minh, giải pháp, trang nội dung)"
$COMPOSE --profile tools build tools
$COMPOSE --profile tools run --rm tools pnpm seed:catalog
$COMPOSE --profile tools run --rm tools pnpm seed:content
$COMPOSE --profile tools run --rm tools pnpm seed:visuals
$COMPOSE --profile tools run --rm tools pnpm seed:enrich || echo "Cảnh báo: bổ sung thông số/ảnh sản phẩm chưa xong, có thể chạy lại sau"

# Sao lưu hằng ngày 02:00
( { crontab -l 2>/dev/null || true; } | { grep -v 'satigroup/scripts/backup.sh' || true; }; echo "0 2 * * * cd $DIR && ./scripts/backup.sh >> /var/log/satigroup-backup.log 2>&1" ) | crontab -

echo
echo "==================== XONG ===================="
echo "Website:   https://$DOMAIN"
$TUNNEL && echo "Cloudflare Tunnel: thêm Public Hostname $DOMAIN → http://localhost:$HTTP_PORT (kiểm tra: curl -I http://127.0.0.1:$HTTP_PORT)"
echo "Quản trị:  https://$DOMAIN/admin  (tạo tài khoản đầu tiên = Super Admin)"
[[ -f /root/satigroup-staging-login.txt ]] && echo "Basic Auth staging: $(cat /root/satigroup-staging-login.txt)  (lưu ở /root/satigroup-staging-login.txt)"
echo "Cấu hình:  $DIR/.env  – điền SMTP_* để nhận email báo giá, rồi chạy: cd $DIR && $COMPOSE up -d app"
echo "=============================================="
