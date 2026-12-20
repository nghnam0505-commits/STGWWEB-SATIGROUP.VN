import net from 'net'

/**
 * Quét file bằng clamd (giao thức INSTREAM) khi có CLAMAV_HOST.
 * Không cấu hình → bỏ qua (trả về 'skipped'). Lỗi kết nối → 'error' để người gọi quyết định.
 */
export type ScanResult = { status: 'clean' } | { status: 'infected'; signature: string } | { status: 'skipped' } | { status: 'error'; message: string }

export function scanBuffer(data: Buffer, opts: { host?: string; port?: number; timeoutMs?: number } = {}): Promise<ScanResult> {
  const host = opts.host ?? process.env.CLAMAV_HOST
  if (!host) return Promise.resolve({ status: 'skipped' })
  const port = opts.port ?? Number(process.env.CLAMAV_PORT || 3310)
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port })
    let reply = ''
    const done = (r: ScanResult) => {
      socket.destroy()
      resolve(r)
    }
    socket.setTimeout(opts.timeoutMs ?? 30_000, () => done({ status: 'error', message: 'timeout' }))
    socket.on('error', (err) => done({ status: 'error', message: err.message }))
    socket.on('data', (chunk) => (reply += chunk.toString()))
    socket.on('end', () => {
      const text = reply.replace(/\0/g, '').trim()
      if (/: OK$/.test(text)) return done({ status: 'clean' })
      const m = /: (.+) FOUND$/.exec(text)
      if (m) return done({ status: 'infected', signature: m[1] })
      done({ status: 'error', message: text || 'empty reply' })
    })
    socket.on('connect', () => {
      socket.write('zINSTREAM\0')
      const CHUNK = 64 * 1024
      for (let i = 0; i < data.length; i += CHUNK) {
        const part = data.subarray(i, i + CHUNK)
        const len = Buffer.alloc(4)
        len.writeUInt32BE(part.length)
        socket.write(len)
        socket.write(part)
      }
      socket.write(Buffer.alloc(4)) // kết thúc luồng
    })
  })
}
