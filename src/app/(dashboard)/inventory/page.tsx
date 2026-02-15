import { createClient } from '@/lib/supabase/server'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency, isLowStock } from '@/lib/business-logic'
import { BarcodeScanner } from '@/components/inventory/BarcodeScanner'
import { InventoryUpdateDialog } from '@/components/inventory/InventoryUpdateDialog'

export default async function InventoryPage() {
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('inventory')
    .select(`
      id,
      quantity,
      min_stock,
      updated_at,
      products (
        id,
        name,
        code,
        jan_code,
        size,
        price_in
      )
    `)
    .order('updated_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">在庫管理</h1>
          <p className="text-gray-500 mt-1">商品の在庫状況を管理します</p>
        </div>
        <BarcodeScanner />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">在庫一覧</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>商品名</TableHead>
                <TableHead>商品コード</TableHead>
                <TableHead>JANコード</TableHead>
                <TableHead>サイズ</TableHead>
                <TableHead className="text-right">税込価格</TableHead>
                <TableHead className="text-right">在庫数</TableHead>
                <TableHead>状態</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!items || items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                    商品データがありません
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => {
                  const product = item.products as unknown as { id: string; name: string; code: string; jan_code: string; size: string; price_in: number } | null
                  const low = isLowStock(item.quantity, item.min_stock)
                  return (
                    <TableRow key={item.id} className={low ? 'bg-red-50' : ''}>
                      <TableCell className="font-medium">{product?.name ?? '-'}</TableCell>
                      <TableCell className="text-gray-500">{product?.code ?? '-'}</TableCell>
                      <TableCell className="text-gray-500 font-mono text-xs">{product?.jan_code ?? '-'}</TableCell>
                      <TableCell>{product?.size ?? '-'}</TableCell>
                      <TableCell className="text-right">{product ? formatCurrency(product.price_in) : '-'}</TableCell>
                      <TableCell className="text-right font-bold">{item.quantity}</TableCell>
                      <TableCell>
                        {low ? (
                          <Badge variant="destructive">在庫少</Badge>
                        ) : (
                          <Badge variant="outline">正常</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <InventoryUpdateDialog
                          inventoryId={item.id}
                          productName={product?.name ?? ''}
                          currentQuantity={item.quantity}
                        />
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
