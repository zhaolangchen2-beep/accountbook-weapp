// ── API 基础 URL，改成你的服务器地址 ────────────────────────
const BASE_URL = 'https://your-server.com/api'  // TODO: 替换为真实地址

/**
 * 通用 request 封装，自动挂载 JWT
 * 返回 Promise<data>，非 2xx 统一 reject
 */
function request(method, path, data = null, options = {}) {
  return new Promise((resolve, reject) => {
    const app = getApp()
    const token = app.globalData.token

    const header = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.header,
    }

    wx.request({
      url: `${BASE_URL}${path}`,
      method,
      data,
      header,
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else if (res.statusCode === 401) {
          // token 失效 → 跳登录
          app.clearAuth()
          wx.reLaunch({ url: '/pages/login/login' })
          reject(new Error('未登录'))
        } else {
          const msg = res.data?.detail || `请求失败(${res.statusCode})`
          reject(new Error(msg))
        }
      },
      fail(err) {
        reject(new Error(err.errMsg || '网络错误'))
      },
    })
  })
}

/**
 * 上传图片（multipart/form-data）
 */
function uploadImage(filePath) {
  return new Promise((resolve, reject) => {
    const app = getApp()
    const token = app.globalData.token

    wx.uploadFile({
      url: `${BASE_URL}/entries/image`,
      filePath,
      name: 'file',
      header: token ? { Authorization: `Bearer ${token}` } : {},
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(res.data))
          } catch {
            resolve(res.data)
          }
        } else {
          reject(new Error(`上传失败(${res.statusCode})`))
        }
      },
      fail(err) {
        reject(new Error(err.errMsg || '上传失败'))
      },
    })
  })
}

// ── Auth ──────────────────────────────────────────────────
export const authAPI = {
  wxLogin: (code) => request('POST', '/auth/wx-login', { code }),
  devLogin: () => request('POST', '/auth/dev-login'),
}

// ── Entries ───────────────────────────────────────────────
export const entryAPI = {
  parseText: (raw_text) => request('POST', '/entries/text', { raw_text }),
  parseImage: (filePath) => uploadImage(filePath),
  create: (body) => request('POST', '/entries', body),
  list: (params = {}) => {
    const qs = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join('&')
    return request('GET', `/entries${qs ? '?' + qs : ''}`)
  },
  update: (id, body) => request('PUT', `/entries/${id}`, body),
  remove: (id) => request('DELETE', `/entries/${id}`),
}

// ── Reports ───────────────────────────────────────────────
export const reportAPI = {
  monthly: (month, scope = 'personal') =>
    request('GET', `/reports/monthly?month=${month}&scope=${scope}`),
}

// ── Families ──────────────────────────────────────────────
export const familyAPI = {
  create: (name) => request('POST', '/families', { name }),
  join: (invite_code) => request('POST', '/families/join', { invite_code }),
  members: (month) => request('GET', `/families/members${month ? '?month=' + month : ''}`),
}
