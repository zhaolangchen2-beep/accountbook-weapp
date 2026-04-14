import { entryAPI } from '../../utils/api'
import { CATEGORY_LABELS, today, confidenceColor } from '../../utils/format'

const CATEGORIES = Object.keys(CATEGORY_LABELS).map(k => ({ key: k, label: CATEGORY_LABELS[k] }))

Page({
  data: {
    mode: 'create',   // 'create' | 'edit'
    entryId: null,
    amount: '',
    merchant: '',
    category: 'other',
    occurred_at: today(),
    note: '',
    source: 'text',
    imagePath: '',
    imageKey: '',
    confidence: 0,
    confidenceColor: '#999',
    categories: CATEGORIES,
    saving: false,
  },

  onLoad(options) {
    const { mode, data, id } = options

    if (mode === 'create' && data) {
      const parsed = JSON.parse(decodeURIComponent(data))
      this.setData({
        mode: 'create',
        amount: parsed.amount != null ? String(parsed.amount) : '',
        merchant: parsed.merchant || '',
        category: parsed.category || 'other',
        occurred_at: parsed.occurred_at || today(),
        note: parsed.note || parsed.rawText || '',
        source: parsed.source || 'text',
        imagePath: parsed.imagePath || '',
        confidence: parsed.confidence || 0,
        confidenceColor: confidenceColor(parsed.confidence || 0),
      })
    } else if (mode === 'edit' && id) {
      this.setData({ mode: 'edit', entryId: id })
      this._loadEntry(id)
    }

    wx.setNavigationBarTitle({ title: mode === 'edit' ? '编辑账单' : '确认入账' })
  },

  async _loadEntry(id) {
    // 直接从首页列表缓存中拿，或通过 API 单独取
    // 简化方案：list 接口无单条，这里从全局缓存获取
    // 生产可加 GET /entries/:id
    const list = await entryAPI.list({})
    const entry = list.find(e => e.id === id)
    if (!entry) return wx.navigateBack()
    this.setData({
      amount: String(entry.amount),
      merchant: entry.merchant || '',
      category: entry.category || 'other',
      occurred_at: entry.occurred_at,
      note: entry.note || '',
      source: entry.source,
      imageKey: entry.image_key || '',
    })
  },

  onAmountInput(e) { this.setData({ amount: e.detail.value }) },
  onMerchantInput(e) { this.setData({ merchant: e.detail.value }) },
  onNoteInput(e) { this.setData({ note: e.detail.value }) },

  onCategoryChange(e) {
    const cat = this.data.categories[e.detail.value]
    this.setData({ category: cat.key })
  },

  onDateChange(e) { this.setData({ occurred_at: e.detail.value }) },

  async onSave() {
    const amount = parseFloat(this.data.amount)
    if (!amount || amount <= 0) return wx.showToast({ title: '请输入有效金额', icon: 'none' })

    this.setData({ saving: true })
    const body = {
      amount,
      merchant: this.data.merchant || null,
      category: this.data.category,
      note: this.data.note || null,
      source: this.data.source,
      occurred_at: this.data.occurred_at,
      image_key: this.data.imageKey || null,
    }

    try {
      if (this.data.mode === 'create') {
        await entryAPI.create(body)
        wx.showToast({ title: '已入账 ✓' })
      } else {
        await entryAPI.update(this.data.entryId, body)
        wx.showToast({ title: '已更新 ✓' })
      }
      setTimeout(() => wx.navigateBack(), 800)
    } catch (e) {
      wx.showToast({ title: e.message, icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  },
})
