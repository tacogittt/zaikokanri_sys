import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/business-logic'
import { SalesChart } from '@/components/analytics/SalesChart'

export default async function AnalyticsPage() {
  const supabase = await createClient()

  // 商品別売上
  const { data: orderItems } = await supabase
    .from('order_items')
    .select(`
      quantity,
      price,
      products ( name )
    `)

  // 商品別集計
  const productSales = new Map<string, number>()
  orderItems?.forEach((item) => {
    const product = item.products as unknown as { name: string } | null
    const name = product?.name ?? '不明'
    const amount = item.price * item.quantity
    productSales.set(name, (productSales.get(name) ?? 0) + amount)
  })

  const ranking = Array.from(productSales.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)

  // 総売上
  const { data: sales } = await supabase.from('sales').select('amount')
  const totalRevenue = sales?.reduce((sum, s) => sum + s.amount, 0) ?? 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">売上分析</h1>
        <p className="text-gray-500 mt-1">売上データを分析します</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-gray-600">累計売上</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesChart />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">商品別売上ランキング</CardTitle>
          </CardHeader>
          <CardContent>
            {ranking.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">データがありません</p>
            ) : (
              <div className="space-y-3">
                {ranking.map(([name, amount], index) => (
                  <div key={name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-400 w-6">{index + 1}</span>
                      <span className="text-sm">{name}</span>
                    </div>
                    <span className="text-sm font-medium">{formatCurrency(amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
