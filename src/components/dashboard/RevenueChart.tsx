'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

// 仮データ（実際はSupabaseから取得）
const data = [
  { month: '1月', revenue: 420000 },
  { month: '2月', revenue: 380000 },
  { month: '3月', revenue: 510000 },
  { month: '4月', revenue: 470000 },
  { month: '5月', revenue: 590000 },
  { month: '6月', revenue: 620000 },
]

export function RevenueChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">売上推移</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 12 }}
              tickFormatter={(v) => `¥${(v / 10000).toFixed(0)}万`}
            />
            <Tooltip
              formatter={(value: number | undefined) => [`¥${(value ?? 0).toLocaleString()}`, '売上']}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#6366f1"
              fill="#e0e7ff"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
