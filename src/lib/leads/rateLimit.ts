/**
 * Giới hạn tần suất gửi form theo khóa (IP đã băm). Lưu trong bộ nhớ tiến trình:
 * đủ cho 1 máy chủ (VPS). Khi chạy nhiều instance cần chuyển sang Redis.
 */
const buckets = new Map<string, number[]>()

export const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 }

export function hit(key: string, now = Date.now(), { max, windowMs } = RATE_LIMIT): boolean {
  const since = now - windowMs
  const list = (buckets.get(key) ?? []).filter((t) => t > since)
  if (list.length >= max) {
    buckets.set(key, list)
    return false
  }
  list.push(now)
  buckets.set(key, list)
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) if (!v.some((t) => t > since)) buckets.delete(k)
  }
  return true
}

export function resetRateLimit() {
  buckets.clear()
}
