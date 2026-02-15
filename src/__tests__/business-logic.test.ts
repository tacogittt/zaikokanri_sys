import {
  isLowStock,
  generateOrderNo,
  calcTaxIncluded,
  calcOrderTotal,
  formatCurrency,
} from '@/lib/business-logic'

describe('isLowStock', () => {
  test('在庫数が最低在庫数未満の場合はtrueを返す', () => {
    expect(isLowStock(3, 5)).toBe(true)
  })

  test('在庫数が最低在庫数と同じ場合はtrueを返す', () => {
    expect(isLowStock(5, 5)).toBe(true)
  })

  test('在庫数が最低在庫数より多い場合はfalseを返す', () => {
    expect(isLowStock(10, 5)).toBe(false)
  })

  test('在庫数が0の場合はtrueを返す', () => {
    expect(isLowStock(0, 5)).toBe(true)
  })
})

describe('generateOrderNo', () => {
  test('ORD-から始まる注文番号を生成する', () => {
    const orderNo = generateOrderNo()
    expect(orderNo).toMatch(/^ORD-\d{8}-[A-Z0-9]{4}$/)
  })

  test('毎回異なる注文番号を生成する', () => {
    const first = generateOrderNo()
    const second = generateOrderNo()
    expect(first).not.toBe(second)
  })
})

describe('calcTaxIncluded', () => {
  test('税抜価格から税込価格（10%）を計算する', () => {
    expect(calcTaxIncluded(1000)).toBe(1100)
  })

  test('端数は切り捨てにする', () => {
    expect(calcTaxIncluded(999)).toBe(1098)
  })

  test('0円の場合は0円を返す', () => {
    expect(calcTaxIncluded(0)).toBe(0)
  })
})

describe('calcOrderTotal', () => {
  test('注文明細の合計金額を計算する', () => {
    const items = [
      { price: 1000, quantity: 2 },
      { price: 500, quantity: 3 },
    ]
    expect(calcOrderTotal(items)).toBe(3500)
  })

  test('明細が空の場合は0を返す', () => {
    expect(calcOrderTotal([])).toBe(0)
  })
})

describe('formatCurrency', () => {
  test('金額を日本円形式にフォーマットする', () => {
    expect(formatCurrency(45231)).toBe('¥45,231')
  })

  test('0円をフォーマットする', () => {
    expect(formatCurrency(0)).toBe('¥0')
  })
})
