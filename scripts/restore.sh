#!/usr/bin/env bash
# Khôi phục từ bản sao lưu. CẢNH BÁO: ghi đè dữ liệu hiện tại.
#   ./scripts/restore.sh /var/backups/satigroup/db-YYYYmmdd-HHMMSS.dump [/var/backups/satigroup/s3-YYYYmmdd-HHMMSS.tar.gz]
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck disable=SC1091
source .env
DB_DUMP=${1:?Thiếu đường dẫn file .dump}
S3_ARCHIVE=${2:-}

read -r -p "Khôi phục sẽ GHI ĐÈ database hiện tại. Gõ 'khoi phuc' để tiếp tục: " CONFIRM
[ "$CONFIRM" = "khoi phuc" ] || { echo "Đã hủy."; exit 1; }

docker compose -f docker-compose.prod.yml stop app
docker compose -f docker-compose.prod.yml exec -T postgres \
  pg_restore -U "${POSTGRES_USER:-satigroup}" -d "${POSTGRES_DB:-satigroup}" --clean --if-exists < "$DB_DUMP"

if [ -n "$S3_ARCHIVE" ]; then
  docker compose -f docker-compose.prod.yml stop s3
  docker run --rm -v satigroup_s3data:/data -v "$(dirname "$S3_ARCHIVE")":/backup alpine \
    sh -c "tar xzf /backup/$(basename "$S3_ARCHIVE") -C /data"
  docker compose -f docker-compose.prod.yml start s3
fi

docker compose -f docker-compose.prod.yml start app
echo "Khôi phục xong. Kiểm tra số bản ghi trong /admin."
