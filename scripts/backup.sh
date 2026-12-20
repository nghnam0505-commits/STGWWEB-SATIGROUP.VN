#!/usr/bin/env bash
# Sao lưu database + file storage. Chạy bằng cron hằng ngày trên VPS:
#   0 2 * * * cd /opt/satigroup && ./scripts/backup.sh >> /var/log/satigroup-backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck disable=SC1091
source .env

STAMP=$(date +%Y%m%d-%H%M%S)
DEST=${BACKUP_DIR:-/var/backups/satigroup}
mkdir -p "$DEST"

echo "[$(date)] Sao lưu database..."
docker compose -f docker-compose.prod.yml exec -T postgres \
  pg_dump -U "${POSTGRES_USER:-satigroup}" -Fc "${POSTGRES_DB:-satigroup}" > "$DEST/db-$STAMP.dump"

echo "[$(date)] Sao lưu file storage..."
docker run --rm -v satigroup_s3data:/data:ro -v "$DEST":/backup alpine \
  tar czf "/backup/s3-$STAMP.tar.gz" -C /data .

# Giữ 14 bản gần nhất mỗi loại
ls -1t "$DEST"/db-*.dump | tail -n +15 | xargs -r rm --
ls -1t "$DEST"/s3-*.tar.gz | tail -n +15 | xargs -r rm --

echo "[$(date)] Xong: $DEST/db-$STAMP.dump, $DEST/s3-$STAMP.tar.gz"
echo "Nhớ đồng bộ thư mục $DEST ra kho lưu trữ ngoài máy chủ (rclone, S3 khác...)."
