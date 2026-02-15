/**
 * 在庫がアラート閾値以下かどうかを判定する
 */
export function isLowStock(quantity: number, minStock: number): boolean {
  return quantity <= minStock
}

/**
 * 注文番号を生成する（例: ORD-20260215-A1B2）
 */
export function generateOrderNo(): string {
  const date = new Date()
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.random().toString(36).toUpperCase().slice(2, 6)
  return `ORD-${dateStr}-${random}`
}

/**
 * 税抜価格から税込価格を計算する（消費税10%、端数切り捨て）
 */
export function calcTaxIncluded(priceEx: number): number {
  return Math.floor(priceEx * 1.1)
}

/**
 * 注文明細の合計金額を計算する
 */
export function calcOrderTotal(
  items: { price: number; quantity: number }[]
): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

/**
 * 金額を日本円形式にフォーマットする
 */
export function formatCurrency(amount: number): string {
  return `¥${amount.toLocaleString('ja-JP')}`
}
