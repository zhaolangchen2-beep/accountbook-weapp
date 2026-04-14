import { entryAPI } from '../../utils/api'
import { today } from '../../utils/format'

Page({
  data: {
    tab: 'text',        // 'text' | 'screenshot' | 'receipt'
    inputText: '',
    imagePath: '',
    loading: false,
  },

  onLoad() {},

  onTabChange(e) {
    this.setData({ tab: e.currentTarget.dataset.tab, inputText: '', imagePath: '' })
  },

  onTextInput(e) {
    this.setData({ inputText: e.detail.value })
  },

  // ── 文字输入提交 ──────────────────────────────
  async onTextSubmit() {
    const text = this.data.inputText.trim()
    if (!text) return wx.showToast({ title: '请先输入内容', icon: 'none' })
    this._parseAndNavigate('text', null, text)
  },

  // ── 选图（截图 / 小票）──────────────────────
  async onChooseImage() {
    const { tempFilePaths } = await new Promise((res, rej) =>
      wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: this.data.tab === 'receipt' ? ['camera', 'album'] : ['album'],
        success: res,
        fail: rej,
      })
    ).catch(() => ({ tempFilePaths: [] }))

    if (!tempFilePaths || tempFilePaths.length === 0) return
    const path = tempFilePaths[0]?.tempFilePath || tempFilePaths[0]
    this.setData({ imagePath: path })
  },

  async onImageSubmit() {
    if (!this.data.imagePath) return wx.showToast({ title: '请先选择图片', icon: 'none' })
    this._parseAndNavigate(this.data.tab, this.data.imagePath, null)
  },

  // ── 统一解析 + 跳确认页 ──────────────────────
  async _parseAndNavigate(source, imagePath, rawText) {
    this.setData({ loading: true })
    wx.showLoading({ title: 'AI 识别中...' })
    try {
      let result
      if (source === 'text') {
        result = await entryAPI.parseText(rawText)
      } else {
        result = await entryAPI.parseImage(imagePath)
      }

      // 把 AI 结果 + 来源信息传给确认页
      const params = encodeURIComponent(JSON.stringify({
        ...result,
        source,
        imagePath: imagePath || '',
        rawText: rawText || '',
        occurred_at: today(),
      }))
      wx.navigateTo({ url: `/pages/confirm/confirm?data=${params}&mode=create` })
    } catch (e) {
      wx.showToast({ title: e.message || 'AI 识别失败，请手动输入', icon: 'none' })
    } finally {
      wx.hideLoading()
      this.setData({ loading: false })
    }
  },
})
