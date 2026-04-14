import { autoLogin } from './utils/auth'

App({
  globalData: {
    token: null,
    userId: null,
    nickname: '',
  },

  onLaunch() {
    // 恢复本地 token
    const token = wx.getStorageSync('token')
    const userId = wx.getStorageSync('userId')
    const nickname = wx.getStorageSync('nickname')
    if (token) {
      this.globalData.token = token
      this.globalData.userId = userId
      this.globalData.nickname = nickname
    }
  },

  /**
   * 获取 token，若无则跳转到登录页
   * 各页面 onLoad 时调用
   */
  async requireAuth() {
    if (this.globalData.token) return true
    try {
      await autoLogin()
      return true
    } catch (e) {
      wx.reLaunch({ url: '/pages/login/login' })
      return false
    }
  },

  setAuth({ token, userId, nickname }) {
    this.globalData.token = token
    this.globalData.userId = userId
    this.globalData.nickname = nickname
    wx.setStorageSync('token', token)
    wx.setStorageSync('userId', userId)
    wx.setStorageSync('nickname', nickname)
  },

  clearAuth() {
    this.globalData.token = null
    this.globalData.userId = null
    this.globalData.nickname = ''
    wx.removeStorageSync('token')
    wx.removeStorageSync('userId')
    wx.removeStorageSync('nickname')
  },
})
