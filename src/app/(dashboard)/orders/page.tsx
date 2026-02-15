import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/business-logic'
import { OrderStatusSelect } from '@/components/orders/OrderStatusSelect'

const statusLabel: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '保留中', variant: 'secondary' },
  confirmed: { label: '確認済', variant: 'default' },
  shipped: { label: '発送済', variant: 'outline' },
  completed: { label: '完了', variant: 'default' },
  cancelled: { label: 'キャンセル', variant: 'destructive' },
}

export default async function OrdersPage() {
  const supabase = await createClient()

  const { data: orders } = await supabase
    .from('orders')
    .select(`
      id,
      order_no,
      status,
      total,
      created_at,
      order_items (
        quantity,
        price,
        products ( name )
      )
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">受注管理</h1>
        <p className="text-gray-500 mt-1">注文の受付・ステータス管理を行います</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">注文一覧</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>注文番号</TableHead>
                <TableHead>商品</TableHead>
                <TableHead>合計金額</TableHead>
                <TableHead>注文日時</TableHead>
                <TableHead>ステータス</TableHead>
                <TableHead>変更</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!orders || orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    注文データがありません
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  const status = statusLabel[order.status] ?? { label: order.status, variant: 'secondary' as const }
                  const items = order.order_items as unknown as { quantity: number; price: number; products: { name: string } | null }[]
                  const itemSummary = items?.map(i => `${i.products?.name ?? '不明'}×${i.quantity}`).join(', ') ?? '-'
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm">{order.order_no}</TableCell>
                      <TableCell className="text-sm text-gray-600 max-w-xs truncate">{itemSummary}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(order.total)}</TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleString('ja-JP')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
