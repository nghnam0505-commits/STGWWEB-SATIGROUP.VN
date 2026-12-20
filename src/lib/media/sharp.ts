import type SharpType from 'sharp'

/**
 * Nạp thư viện xử lý ảnh sharp nếu CPU máy chủ chạy được.
 * Một số VPS dùng CPU ảo đời cũ (không có x86-64-v2/SSE4.1): bản native và bản
 * WebAssembly của sharp đều không chạy. Khi đó website vẫn hoạt động, ảnh được
 * lưu nguyên bản, chỉ không tạo các cỡ thu nhỏ/WebP.
 * Đặt SHARP_DISABLED=true để tắt chủ động (dùng khi kiểm thử).
 */
export async function loadSharp(): Promise<typeof SharpType | undefined> {
  if (process.env.SHARP_DISABLED === 'true') return undefined
  try {
    const mod = await import('sharp')
    const sharp = (mod.default ?? mod) as typeof SharpType
    // Gọi thử một lần: một số lỗi CPU chỉ lộ ra khi xử lý ảnh
    await sharp({ create: { width: 1, height: 1, channels: 3, background: '#000' } })
      .png()
      .toBuffer()
    return sharp
  } catch (err) {
    console.warn(
      '[media] Không nạp được sharp (CPU máy chủ không hỗ trợ?). Ảnh sẽ lưu nguyên bản, không tạo cỡ thu nhỏ.',
      err instanceof Error ? err.message.split('\n')[0] : err,
    )
    return undefined
  }
}
