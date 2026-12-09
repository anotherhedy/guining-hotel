const prefix = 'guining:v2:'
const SAVE_CODE_PREFIX = 'GN2:'
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function encodeUtf8Base64(text) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return window.btoa(binary)
}

function decodeUtf8Base64(base64) {
  const binary = window.atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

export const gameStorage = {
  getItem(key) {
    return window.localStorage.getItem(prefix + key)
  },
  setItem(key, value) {
    window.localStorage.setItem(prefix + key, value)
  },
  clear() {
    Object.keys(window.localStorage)
      .filter(key => key.startsWith(prefix))
      .forEach(key => window.localStorage.removeItem(key))
  },
  exportSaveCode() {
    const data = {}
    Object.keys(window.localStorage)
      .filter(key => key.startsWith(prefix))
      .sort()
      .forEach(fullKey => {
        const shortKey = fullKey.slice(prefix.length)
        const value = window.localStorage.getItem(fullKey)
        if (typeof value === 'string') {
          data[shortKey] = value
        }
      })
    const keys = Object.keys(data)
    if (keys.length === 0) {
      return { ok: false, error: '当前暂无可导出的存档进度' }
    }
    const payload = JSON.stringify({ v: 2, data })
    return { ok: true, code: SAVE_CODE_PREFIX + encodeUtf8Base64(payload), count: keys.length }
  },
  importSaveCode(rawCode) {
    const cleaned = String(rawCode || '').replace(/\s+/g, '')
    if (!cleaned) {
      return { ok: false, error: '请先粘贴存档码' }
    }
    if (!cleaned.startsWith(SAVE_CODE_PREFIX)) {
      return { ok: false, error: '存档码格式不正确（需以 GN2: 开头）' }
    }
    try {
      const jsonText = decodeUtf8Base64(cleaned.slice(SAVE_CODE_PREFIX.length))
      const parsed = JSON.parse(jsonText)
      if (!parsed || parsed.v !== 2 || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
        return { ok: false, error: '存档码版本不受支持或内容已损坏' }
      }
      const entries = Object.entries(parsed.data)
      if (entries.length === 0 || entries.length > 100) {
        return { ok: false, error: '存档码内容异常，无法导入' }
      }
      for (const [key, value] of entries) {
        if (!key || FORBIDDEN_KEYS.has(key) || typeof value !== 'string') {
          return { ok: false, error: '存档码包含无效字段，已中止导入' }
        }
      }
      this.clear()
      for (const [key, value] of entries) {
        this.setItem(key, value)
      }
      return { ok: true, count: entries.length }
    } catch {
      return { ok: false, error: '存档码解析失败，请确认是否复制完整' }
    }
  },
}
