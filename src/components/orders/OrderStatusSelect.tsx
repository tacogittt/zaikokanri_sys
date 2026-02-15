'use client'

import { useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const statuses = [
  { value: 'pending', label: '保留中' },
  { value: 'confirmed', label: '確認済' },
  { value: 'shipped', label: '発送済' },
  { value: 'completed', label: '完了' },
  { value: 'cancelled', label: 'キャンセル' },
]

interface Props {
  orderId: string
  currentStatus: string
}

export function OrderStatusSelect({ orderId, currentStatus }: Props) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleChange = async (value: string) => {
    setLoading(true)
    const supabase = createClient()
    await supabase.from('orders').update({ status: value }).eq('id', orderId)
    setLoading(false)
    router.refresh()
  }

  return (
    <Select defaultValue={currentStatus} onValueChange={handleChange} disabled={loading}>
      <SelectTrigger className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {statuses.map(({ value, label }) => (
          <SelectItem key={value} value={value}>{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
