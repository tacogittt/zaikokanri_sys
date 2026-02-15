'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface Props {
  inventoryId: string
  productName: string
  currentQuantity: number
}

export function InventoryUpdateDialog({ inventoryId, productName, currentQuantity }: Props) {
  const [open, setOpen] = useState(false)
  const [quantity, setQuantity] = useState(currentQuantity)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleUpdate = async () => {
    if (!Number.isInteger(quantity) || quantity < 0) {
      setError('在庫数は0以上の整数を入力してください')
      return
    }
    setError(null)
    setLoading(true)
    const supabase = createClient()
    const { error: dbError } = await supabase
      .from('inventory')
      .update({ quantity, updated_at: new Date().toISOString() })
      .eq('id', inventoryId)
    setLoading(false)
    if (dbError) {
      setError('更新に失敗しました。もう一度お試しください。')
      return
    }
    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => { setError(null); setOpen(true) }}>
        更新
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>在庫数を更新</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">{productName}</p>
            <div className="space-y-2">
              <Label>在庫数</Label>
              <Input
                type="number"
                min={0}
                step={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
              {error && <p className="text-xs text-red-500">{error}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>キャンセル</Button>
            <Button onClick={handleUpdate} disabled={loading}>
              {loading ? '更新中...' : '更新'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
