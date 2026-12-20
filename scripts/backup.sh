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

# Đẩy bản sao ra kho S3 ngoài máy chủ (khuyến nghị). Cấu hình trong .env:
#   BACKUP_S3_ENDPOINT=https://...  BACKUP_S3_BUCKET=satigroup-backup
#   BACKUP_S3_ACCESS_KEY_ID=...     BACKUP_S3_SECRET_ACCESS_KEY=...  BACKUP_S3_REGION=auto
if [[ -n "${BACKUP_S3_BUCKET:-}" ]]; then
  echo "[$(date)] Đẩy bản sao ra s3://$BACKUP_S3_BUCKET ..."
  for f in "db-$STAMP.dump" "s3-$STAMP.tar.gz"; do
    docker run --rm -v "$DEST":/backup:ro \
      -e AWS_ACCESS_KEY_ID="$BACKUP_S3_ACCESS_KEY_ID" -e AWS_SECRET_ACCESS_KEY="$BACKUP_S3_SECRET_ACCESS_KEY" \
      -e AWS_DEFAULT_REGION="${BACKUP_S3_REGION:-auto}" \
      amazon/aws-cli ${BACKUP_S3_ENDPOINT:+--endpoint-url "$BACKUP_S3_ENDPOINT"} \
      s3 cp "/backup/$f" "s3://$BACKUP_S3_BUCKET/$(hostname)/$f" --only-show-errors
  done
  echo "[$(date)] Đã đẩy bản sao ra ngoài máy chủ."
else
  echo "CẢNH BÁO: chưa cấu hình BACKUP_S3_BUCKET – bản sao chỉ nằm trên máy chủ này."
fi
