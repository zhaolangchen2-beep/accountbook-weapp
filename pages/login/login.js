import { autoLogin, devLogin } from '../../utils/auth'

Page({
  data: { loading: false },

  async onWxLogin() {
    if (this.data.loading) return
    this.setData({ loading: true })
    try {
      await autoLogin()
      wx.reLaunch({ url: '/pages/index/index' })
    } catch (e) {
      wx.showToast({ title: e.message || '登录失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 开发模式快捷登录
  async onDevLogin() {
    this.setData({ loading: true })
    try {
      await devLogin()
      wx.reLaunch({ url: '/pages/index/index' })
    } catch (e) {
      wx.showToast({ title: e.message || '登录失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },
})
