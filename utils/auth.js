import { authAPI } from './api'

/**
 * 微信一键登录 → 换取 JWT
 * 返回 Promise<void>，成功后 globalData 已写入 token
 */
export function autoLogin() {
  return new Promise((resolve, reject) => {
    wx.login({
      success: async ({ code }) => {
        try {
          const res = await authAPI.wxLogin(code)
          getApp().setAuth({
            token: res.access_token,
            userId: res.user_id,
            nickname: res.nickname,
          })
          resolve(res)
        } catch (e) {
          reject(e)
        }
      },
      fail: (err) => reject(new Error(err.errMsg)),
    })
  })
}

/**
 * 开发环境快捷登录（跳过微信 code 换取）
 */
export function devLogin() {
  return authAPI.devLogin().then((res) => {
    getApp().setAuth({
      token: res.access_token,
      userId: res.user_id,
      nickname: res.nickname,
    })
    return res
  })
}
