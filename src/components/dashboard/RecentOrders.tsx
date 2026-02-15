import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/business-logic'

const statusLabel: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '保留中', variant: 'secondary' },
  confirmed: { label: '確認済', variant: 'default' },
  shipped: { label: '発送済', variant: 'outline' },
  completed: { label: '完了', variant: 'default' },
  cancelled: { label: 'キャンセル', variant: 'destructive' },
}

export async function RecentOrders() {
  const supabase = await createClient()

  const { data: orders } = await supabase
    .from('orders')
    .select('id, order_no, status, total, created_at')
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">最近の注文</CardTitle>
      </CardHeader>
      <CardContent>
        {!orders || orders.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">注文データがありません</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const status = statusLabel[order.status] ?? { label: order.status, variant: 'secondary' as const }
              return (
                <div key={order.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium">{order.order_no}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(order.created_at).toLocaleDateString('ja-JP')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={status.variant}>{status.label}</Badge>
                    <span className="text-sm font-medium">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
