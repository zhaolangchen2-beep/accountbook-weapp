import { entryAPI } from '../../utils/api'
import { formatAmount, formatMonth, CATEGORY_LABELS, CATEGORY_COLORS, currentMonth, prevMonth, nextMonth } from '../../utils/format'

Page({
  data: {
    month: currentMonth(),
    monthLabel: '',
    scope: 'personal',   // 'personal' | 'family'
    total: '¥0.00',
    prevTotal: '¥0.00',
    growthRate: null,     // null | number (%)
    categories: [],       // [{label, amount, pct, color}]
    topEntries: [],       // top 5 单笔
    hasFamily: false,
    loading: false,
  },

  async onLoad() {
    const ok = await getApp().requireAuth()
    if (!ok) return
    this.setData({ monthLabel: formatMonth(this.data.month) })
    this.loadReport()
  },

  onShow() { this.loadReport() },

  onScopeChange(e) {
    this.setData({ scope: e.currentTarget.dataset.scope })
    this.loadReport()
  },

  onPrevMonth() {
    const m = prevMonth(this.data.month)
    this.setData({ month: m, monthLabel: formatMonth(m) })
    this.loadReport()
  },

  onNextMonth() {
    const m = nextMonth(this.data.month)
    if (m > currentMonth()) return
    this.setData({ month: m, monthLabel: formatMonth(m) })
    this.loadReport()
  },

  async loadReport() {
    this.setData({ loading: true })
    try {
      // 获取当月和上月数据
      const [current, previous] = await Promise.all([
        entryAPI.list({ month: this.data.month }),
        entryAPI.list({ month: prevMonth(this.data.month) }),
      ])

      const total = current.reduce((s, e) => s + parseFloat(e.amount), 0)
      const prevTotalNum = previous.reduce((s, e) => s + parseFloat(e.amount), 0)

      // 分类统计
      const catMap = {}
      current.forEach(e => {
        catMap[e.category] = (catMap[e.category] || 0) + parseFloat(e.amount)
      })
      const categories = Object.entries(catMap)
        .sort((a, b) => b[1] - a[1])
        .map(([cat, amt]) => ({
          key: cat,
          label: CATEGORY_LABELS[cat] || cat,
          amount: formatAmount(amt),
          pct: total > 0 ? Math.round((amt / total) * 100) : 0,
          color: CATEGORY_COLORS[cat] || '#B0BEC5',
        }))

      // Top 5 单笔
      const topEntries = [...current]
        .sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount))
        .slice(0, 5)
        .map(e => ({
          ...e,
          amountLabel: formatAmount(e.amount),
          categoryLabel: CATEGORY_LABELS[e.category] || e.category,
        }))

      // 环比
      const growthRate = prevTotalNum > 0
        ? Math.round(((total - prevTotalNum) / prevTotalNum) * 100)
        : null

      this.setData({
        total: formatAmount(total),
        prevTotal: formatAmount(prevTotalNum),
        growthRate,
        categories,
        topEntries,
      })

      // 画饼图
      if (categories.length > 0) {
        this._drawPie(categories, total)
      }
    } catch (e) {
      wx.showToast({ title: e.message, icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  _drawPie(categories, total) {
    const query = wx.createSelectorQuery()
    query.select('#pieCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res[0]?.node) return
      const canvas = res[0].node
      const ctx = canvas.getContext('2d')
      const size = res[0].width
      canvas.width = size * wx.getWindowInfo().pixelRatio
      canvas.height = size * wx.getWindowInfo().pixelRatio
      ctx.scale(wx.getWindowInfo().pixelRatio, wx.getWindowInfo().pixelRatio)

      const cx = size / 2, cy = size / 2, r = size * 0.38
      let startAngle = -Math.PI / 2

      // 画扇形
      categories.forEach(cat => {
        const slice = (cat.pct / 100) * 2 * Math.PI
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, r, startAngle, startAngle + slice)
        ctx.closePath()
        ctx.fillStyle = cat.color
        ctx.fill()
        startAngle += slice
      })

      // 中心白圆（甜甜圈效果）
      ctx.beginPath()
      ctx.arc(cx, cy, r * 0.55, 0, 2 * Math.PI)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()

      // 中心文字
      ctx.textAlign = 'center'
      ctx.fillStyle = '#1A6B3C'
      ctx.font = `bold ${size * 0.07}px sans-serif`
      ctx.fillText('支出', cx, cy - size * 0.03)
      ctx.fillStyle = '#1A1A1A'
      ctx.font = `bold ${size * 0.06}px sans-serif`
      ctx.fillText(this.data.total, cx, cy + size * 0.07)
    })
  },
})
