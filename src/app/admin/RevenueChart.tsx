'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface MonthlyRevenue {
  month: string
  ca: number
}

export default function RevenueChart({ data }: { data: MonthlyRevenue[] }) {
  if (!data.length) {
    return <p className="text-gray-400 text-sm py-8 text-center">Pas encore de données</p>
  }
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fontSize: 11, fill: '#9ca3af' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v.toLocaleString('fr-FR')} TND`}
          width={90}
        />
        <Tooltip
          formatter={(value: number) => [`${value.toLocaleString('fr-FR', { minimumFractionDigits: 3 })} TND`, 'CA TTC']}
          contentStyle={{ fontSize: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}
        />
        <Bar dataKey="ca" fill="#f5c200" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
