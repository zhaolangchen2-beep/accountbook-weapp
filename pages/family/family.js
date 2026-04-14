import { familyAPI } from '../../utils/api'
import { formatAmount, currentMonth } from '../../utils/format'

Page({
  data: {
    hasFamily: false,
    inviteCode: '',
    members: [],
    totalLabel: '',
    inputCode: '',
    familyName: '',
    month: currentMonth(),
    loading: false,
  },

  async onLoad() {
    const ok = await getApp().requireAuth()
    if (!ok) return
    this.loadMembers()
  },

  onShow() { this.loadMembers() },

  async loadMembers() {
    this.setData({ loading: true })
    try {
      const members = await familyAPI.members(this.data.month)
      const total = members.reduce((s, m) => s + m.monthly_total, 0)
      this.setData({
        hasFamily: true,
        members: members.map(m => ({ ...m, totalLabel: formatAmount(m.monthly_total) })),
        totalLabel: formatAmount(total),
      })
    } catch (e) {
      // 未加入家庭组
      if (e.message?.includes('未加入')) {
        this.setData({ hasFamily: false })
      } else {
        wx.showToast({ title: e.message, icon: 'none' })
      }
    } finally {
      this.setData({ loading: false })
    }
  },

  onCodeInput(e) { this.setData({ inputCode: e.detail.value }) },
  onNameInput(e) { this.setData({ familyName: e.detail.value }) },

  async onCreateFamily() {
    this.setData({ loading: true })
    try {
      const res = await familyAPI.create(this.data.familyName || '我的家庭')
      wx.showModal({
        title: '家庭组已创建',
        content: `邀请码：${res.invite_code}\n分享给家人，让他们输入邀请码加入`,
        showCancel: false,
      })
      this.setData({ inviteCode: res.invite_code })
      this.loadMembers()
    } catch (e) {
      wx.showToast({ title: e.message, icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  async onJoinFamily() {
    const code = this.data.inputCode.trim().toUpperCase()
    if (code.length < 6) return wx.showToast({ title: '请输入邀请码', icon: 'none' })
    this.setData({ loading: true })
    try {
      await familyAPI.join(code)
      wx.showToast({ title: '已加入家庭组 ✓' })
      this.loadMembers()
    } catch (e) {
      wx.showToast({ title: e.message, icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  onShareInvite() {
    wx.showModal({
      title: '邀请家人',
      content: `邀请码：${this.data.inviteCode || '请先创建或加入家庭组'}`,
      confirmText: '复制',
      success: ({ confirm }) => {
        if (confirm && this.data.inviteCode) {
          wx.setClipboardData({ data: this.data.inviteCode })
          wx.showToast({ title: '邀请码已复制' })
        }
      },
    })
  },
})
