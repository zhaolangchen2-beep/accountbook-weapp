/** 分类中文映射 */
export const CATEGORY_LABELS = {
  dining:        '🍜 餐饮',
  transport:     '🚌 交通',
  shopping:      '🛍 购物',
  entertainment: '🎬 娱乐',
  home:          '🏠 家居',
  medical:       '💊 医疗',
  education:     '📚 教育',
  other:         '📦 其他',
}

export const CATEGORY_COLORS = {
  dining:        '#FF6B6B',
  transport:     '#4ECDC4',
  shopping:      '#45B7D1',
  entertainment: '#96CEB4',
  home:          '#FFEAA7',
  medical:       '#DDA0DD',
  education:     '#98D8C8',
  other:         '#B0BEC5',
}

/** ¥1,234.56 */
export function formatAmount(amount) {
  if (amount == null) return '—'
  return '¥' + Number(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/** 2026-04-13 → 4月13日 */
export function formatDate(dateStr) {
  if (!dateStr) return ''
  const [, m, d] = dateStr.split('-')
  return `${parseInt(m)}月${parseInt(d)}日`
}

/** 2026-04-13 → 今天 / 昨天 / 4月13日 */
export function formatDateRelative(dateStr) {
  if (!dateStr) return ''
  const today = new Date()
  const target = new Date(dateStr)
  const diffDays = Math.floor((today - target) / 86400000)
  if (diffDays === 0) return '今天'
  if (diffDays === 1) return '昨天'
  return formatDate(dateStr)
}

/** 当前月份 YYYY-MM */
export function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/** YYYY-MM → YYYY年M月 */
export function formatMonth(monthStr) {
  if (!monthStr) return ''
  const [y, m] = monthStr.split('-')
  return `${y}年${parseInt(m)}月`
}

/** 上一个月 */
export function prevMonth(monthStr) {
  const [y, m] = monthStr.split('-').map(Number)
  if (m === 1) return `${y - 1}-12`
  return `${y}-${String(m - 1).padStart(2, '0')}`
}

/** 下一个月 */
export function nextMonth(monthStr) {
  const [y, m] = monthStr.split('-').map(Number)
  if (m === 12) return `${y + 1}-01`
  return `${y}-${String(m + 1).padStart(2, '0')}`
}

/** 今天 YYYY-MM-DD */
export function today() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

/** 置信度 → 颜色 */
export function confidenceColor(score) {
  if (score >= 0.8) return '#2E9E5B'
  if (score >= 0.6) return '#F59E0B'
  return '#EF4444'
}
