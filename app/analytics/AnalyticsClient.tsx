'use client'

import { useState, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts'
import { Opportunity, Plan } from '@/types'
import { TrendingUp, PieChart as PieChartIcon, BarChart2, Plus, Trash2 } from 'lucide-react'

interface Props {
  opportunities: Opportunity[]
  plans: Plan[]
}

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4']

const categoryLabels: Record<string, string> = {
  freelance: 'フリーランス',
  investment: '投資',
  side_business: '副業',
  affiliate: 'アフィリエイト',
  content: 'コンテンツ',
  other: 'その他',
}

type ChartTab = 'bar' | 'pie' | 'line'

export default function AnalyticsClient({ opportunities, plans: initialPlans }: Props) {
  const [chartTab, setChartTab] = useState<ChartTab>('bar')
  const [plans, setPlans] = useState<Plan[]>(initialPlans)
  const [showPlanForm, setShowPlanForm] = useState(false)
  const [planForm, setPlanForm] = useState({
    opportunity_id: '',
    target_amount: '',
    start_date: '',
    end_date: '',
    notes: '',
  })
  const [planLoading, setPlanLoading] = useState(false)

  // Bar chart: カテゴリ別収益
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {}
    opportunities.forEach((o) => {
      const key = categoryLabels[o.category] ?? o.category
      map[key] = (map[key] ?? 0) + o.projected_revenue
    })
    return Object.entries(map).map(([name, value]) => ({ name, value }))
  }, [opportunities])

  // Pie chart: ステータス別
  const statusData = useMemo(() => {
    const map: Record<string, number> = {
      '進行中': 0, '一時停止': 0, '完了': 0, 'キャンセル': 0,
    }
    const labelMap: Record<string, string> = {
      active: '進行中', paused: '一時停止', completed: '完了', cancelled: 'キャンセル',
    }
    opportunities.forEach((o) => {
      const key = labelMap[o.status]
      if (key) map[key] = (map[key] ?? 0) + 1
    })
    return Object.entries(map)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }))
  }, [opportunities])

  // Line chart: 月別登録数と収益
  const monthlyData = useMemo(() => {
    const map: Record<string, { month: string; count: number; revenue: number }> = {}
    opportunities.forEach((o) => {
      const month = o.created_at.slice(0, 7)
      if (!map[month]) map[month] = { month, count: 0, revenue: 0 }
      map[month].count += 1
      map[month].revenue += o.projected_revenue
    })
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month)).slice(-12)
  }, [opportunities])

  const totalRevenue = opportunities.reduce((s, o) => s + o.projected_revenue, 0)
  const activeRevenue = opportunities
    .filter((o) => o.status === 'active')
    .reduce((s, o) => s + o.projected_revenue, 0)

  // プラン追加
  const handlePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPlanLoading(true)
    const res = await fetch('/api/plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...planForm,
        target_amount: Number(planForm.target_amount),
      }),
    })
    if (res.ok) {
      const { data } = await res.json()
      const opp = opportunities.find((o) => o.id === data.opportunity_id)
      setPlans((prev) => [{ ...data, opportunity: opp }, ...prev])
      setPlanForm({ opportunity_id: '', target_amount: '', start_date: '', end_date: '', notes: '' })
      setShowPlanForm(false)
    }
    setPlanLoading(false)
  }

  const handleDeletePlan = async (id: string) => {
    if (!confirm('このプランを削除しますか？')) return
    await fetch(`/api/plans/${id}`, { method: 'DELETE' })
    setPlans((prev) => prev.filter((p) => p.id !== id))
  }

  const chartTabs: { key: ChartTab; label: string; icon: React.ReactNode }[] = [
    { key: 'bar', label: 'カテゴリ別', icon: <BarChart2 size={16} /> },
    { key: 'pie', label: 'ステータス', icon: <PieChartIcon size={16} /> },
    { key: 'line', label: '月別推移', icon: <TrendingUp size={16} /> },
  ]

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs text-gray-500 mb-1">案件総数</p>
          <p className="text-2xl font-bold text-gray-800">{opportunities.length}件</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs text-gray-500 mb-1">予想総収益</p>
          <p className="text-2xl font-bold text-emerald-600">¥{totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-xs text-gray-500 mb-1">進行中収益</p>
          <p className="text-2xl font-bold text-blue-600">¥{activeRevenue.toLocaleString()}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          {chartTabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setChartTab(t.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                chartTab === t.key
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {chartTab === 'bar' && (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `¥${(v / 10000).toFixed(0)}万`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => typeof v === 'number' ? `¥${v.toLocaleString()}` : v} />
              <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartTab === 'pie' && (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                outerRadius={110}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {statusData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        )}

        {chartTab === 'line' && (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tickFormatter={(v) => `¥${(v / 10000).toFixed(0)}万`} tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#10b981" name="収益" strokeWidth={2} dot={{ r: 4 }} />
              <Line yAxisId="right" type="monotone" dataKey="count" stroke="#3b82f6" name="案件数" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        )}

        {opportunities.length === 0 && (
          <div className="text-center py-10 text-gray-400 text-sm">
            案件を登録するとグラフが表示されます
          </div>
        )}
      </div>

      {/* Plans */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-800">収益プラン</h2>
          <button
            onClick={() => setShowPlanForm(!showPlanForm)}
            className="flex items-center gap-1.5 bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
          >
            <Plus size={16} />
            プラン追加
          </button>
        </div>

        {showPlanForm && (
          <form onSubmit={handlePlanSubmit} className="bg-gray-50 rounded-xl p-4 mb-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">案件</label>
                <select
                  value={planForm.opportunity_id}
                  onChange={(e) => setPlanForm((p) => ({ ...p, opportunity_id: e.target.value }))}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">選択してください</option>
                  {opportunities.map((o) => (
                    <option key={o.id} value={o.id}>{o.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">目標金額（円）</label>
                <input
                  type="number"
                  value={planForm.target_amount}
                  onChange={(e) => setPlanForm((p) => ({ ...p, target_amount: e.target.value }))}
                  required
                  min={0}
                  placeholder="500000"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">開始日</label>
                <input
                  type="date"
                  value={planForm.start_date}
                  onChange={(e) => setPlanForm((p) => ({ ...p, start_date: e.target.value }))}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">終了日</label>
                <input
                  type="date"
                  value={planForm.end_date}
                  onChange={(e) => setPlanForm((p) => ({ ...p, end_date: e.target.value }))}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">メモ</label>
              <textarea
                value={planForm.notes}
                onChange={(e) => setPlanForm((p) => ({ ...p, notes: e.target.value }))}
                rows={2}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPlanForm(false)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={planLoading}
                className="flex-1 bg-emerald-600 text-white rounded-lg px-3 py-2 text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
              >
                {planLoading ? '保存中...' : '保存'}
              </button>
            </div>
          </form>
        )}

        {plans.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">プランがまだありません</p>
        ) : (
          <div className="space-y-3">
            {plans.map((plan) => {
              const diff = (plan.opportunity?.projected_revenue ?? 0) - plan.target_amount
              return (
                <div
                  key={plan.id}
                  className="flex items-start justify-between gap-3 p-4 rounded-xl border border-gray-100 bg-gray-50"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-sm truncate">
                      {plan.opportunity?.title ?? '不明な案件'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {plan.start_date} 〜 {plan.end_date}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-gray-600">
                        目標: <strong>¥{plan.target_amount.toLocaleString()}</strong>
                      </span>
                      <span className={`text-xs font-medium ${diff >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                        差異: {diff >= 0 ? '+' : ''}¥{diff.toLocaleString()}
                      </span>
                    </div>
                    {plan.notes && (
                      <p className="text-xs text-gray-400 mt-1">{plan.notes}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeletePlan(plan.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
