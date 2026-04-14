import { entryAPI } from '../../utils/api'
import { formatAmount, formatDateRelative, CATEGORY_LABELS, currentMonth, prevMonth, nextMonth, formatMonth } from '../../utils/format'

Page({
  data: {
    month: currentMonth(),
    monthLabel: '',
    entries: [],
    groupedEntries: [],  // [{date, label, items}]
    monthTotal: 0,
    loading: false,
    hasMore: false,
  },

  async onLoad() {
    const ok = await getApp().requireAuth()
    if (!ok) return
    this.refreshMonthLabel()
    await this.loadEntries()
  },

  onShow() {
    // 从记账页返回后刷新
    this.loadEntries()
  },

  refreshMonthLabel() {
    this.setData({ monthLabel: formatMonth(this.data.month) })
  },

  async loadEntries() {
    this.setData({ loading: true })
    try {
      const list = await entryAPI.list({ month: this.data.month })
      const total = list.reduce((s, e) => s + parseFloat(e.amount), 0)
      this.setData({
        entries: list,
        monthTotal: formatAmount(total),
        groupedEntries: this._groupByDate(list),
      })
    } catch (e) {
      wx.showToast({ title: e.message, icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  _groupByDate(list) {
    const map = {}
    list.forEach(entry => {
      const key = entry.occurred_at
      if (!map[key]) map[key] = []
      map[key].push({
        ...entry,
        amountLabel: formatAmount(entry.amount),
        categoryLabel: CATEGORY_LABELS[entry.category] || entry.category,
      })
    })
    return Object.keys(map)
      .sort((a, b) => b.localeCompare(a))
      .map(date => ({
        date,
        label: formatDateRelative(date),
        dayTotal: formatAmount(map[date].reduce((s, e) => s + parseFloat(e.amount), 0)),
        items: map[date],
      }))
  },

  onPrevMonth() {
    const m = prevMonth(this.data.month)
    this.setData({ month: m })
    this.refreshMonthLabel()
    this.loadEntries()
  },

  onNextMonth() {
    const m = nextMonth(this.data.month)
    const now = currentMonth()
    if (m > now) return  // 不能跳到未来
    this.setData({ month: m })
    this.refreshMonthLabel()
    this.loadEntries()
  },

  onAddEntry() {
    wx.navigateTo({ url: '/pages/add/add' })
  },

  onEntryTap(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/confirm/confirm?id=${id}&mode=edit` })
  },

  async onEntryDelete(e) {
    const { id } = e.currentTarget.dataset
    const { confirm } = await new Promise(r =>
      wx.showModal({ title: '确认删除', content: '删除后不可恢复', success: r })
    )
    if (!confirm) return
    try {
      await entryAPI.remove(id)
      wx.showToast({ title: '已删除' })
      this.loadEntries()
    } catch (err) {
      wx.showToast({ title: err.message, icon: 'none' })
    }
  },
})
