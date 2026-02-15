import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, ShoppingCart, TrendingUp, AlertTriangle } from 'lucide-react'
import { formatCurrency, isLowStock } from '@/lib/business-logic'
import { RevenueChart } from '@/components/dashboard/RevenueChart'
import { RecentOrders } from '@/components/dashboard/RecentOrders'

export default async function DashboardPage() {
  const supabase = await createClient()

  // 総売上
  const { data: salesData } = await supabase
    .from('sales')
    .select('amount')
  const totalRevenue = salesData?.reduce((sum, s) => sum + s.amount, 0) ?? 0

  // 本日の注文数
  const today = new Date().toISOString().split('T')[0]
  const { count: todayOrders } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', `${today}T00:00:00`)

  // 総在庫数
  const { data: inventoryData } = await supabase
    .from('inventory')
    .select('quantity')
  const totalStock = inventoryData?.reduce((sum, i) => sum + i.quantity, 0) ?? 0

  // 低在庫アラート数
  const { data: lowStockData } = await supabase
    .from('inventory')
    .select('quantity, min_stock')
  const lowStockCount = lowStockData?.filter(i => isLowStock(i.quantity, i.min_stock)).length ?? 0

  const kpis = [
    {
      title: '総売上',
      value: formatCurrency(totalRevenue),
      icon: TrendingUp,
      description: '累計売上金額',
    },
    {
      title: '本日の注文数',
      value: `${todayOrders ?? 0}件`,
      icon: ShoppingCart,
      description: '本日受け付けた注文',
    },
    {
      title: '総在庫数',
      value: `${totalStock.toLocaleString()}個`,
      icon: Package,
      description: '全商品の在庫合計',
    },
    {
      title: '低在庫アラート',
      value: `${lowStockCount}件`,
      icon: AlertTriangle,
      description: '補充が必要な商品数',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">ダッシュボード</h1>
        <p className="text-gray-500 mt-1">在庫・注文・売上の概況</p>
      </div>

      {/* KPIカード */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ title, value, icon: Icon, description }) => (
          <Card key={title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
              <Icon className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{value}</div>
              <p className="text-xs text-gray-500 mt-1">{description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* グラフ・最近の注文 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        <RecentOrders />
      </div>
    </div>
  )
}
