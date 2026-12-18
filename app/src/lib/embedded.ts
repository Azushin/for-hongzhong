export function isWeChat() {
  return typeof navigator !== 'undefined' && /MicroMessenger/i.test(navigator.userAgent)
}

// 部分内置浏览器没有 randomUUID，仍用系统随机数生成同等格式的请求编号。
export function newRequestId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  const hex = Array.from(bytes, b => b.toString(16).padStart(2,'0')).join('')
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-')
}

// 覆盖读取响应正文的时间，兼容缺少 AbortSignal.timeout 的手机浏览器。
export async function requestJSON<T>(url:string, options:RequestInit, timeout:number) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)
  try {
    const res = await fetch(url, { ...options, signal: controller.signal })
    const data: T = await res.json()
    return { res, data }
  } finally {
    window.clearTimeout(timer)
  }
}
