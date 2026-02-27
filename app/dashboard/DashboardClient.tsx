'use client'

import { useState, useEffect, useCallback } from 'react'
import { Opportunity, OpportunityCategory, OpportunityStatus } from '@/types'
import OpportunityCard from '@/components/OpportunityCard'
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react'

const categoryOptions: { value: string; label: string }[] = [
  { value: '', label: 'すべて' },
  { value: 'freelance', label: 'フリーランス' },
  { value: 'investment', label: '投資' },
  { value: 'side_business', label: '副業' },
  { value: 'affiliate', label: 'アフィリエイト' },
  { value: 'content', label: 'コンテンツ' },
  { value: 'other', label: 'その他' },
]

const statusOptions: { value: string; label: string }[] = [
  { value: '', label: 'すべて' },
  { value: 'active', label: '進行中' },
  { value: 'paused', label: '一時停止' },
  { value: 'completed', label: '完了' },
  { value: 'cancelled', label: 'キャンセル' },
]

export default function DashboardClient() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 9

  const fetchOpportunities = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      ...(search && { search }),
      ...(category && { category }),
      ...(status && { status }),
    })

    const res = await fetch(`/api/opportunities?${params}`)
    if (res.ok) {
      const data = await res.json()
      setOpportunities(data.data ?? [])
      setTotal(data.count ?? 0)
    }
    setLoading(false)
  }, [page, search, category, status])

  useEffect(() => {
    fetchOpportunities()
  }, [fetchOpportunities])

  const handleDelete = async (id: string) => {
    if (!confirm('この案件を削除しますか？')) return
    await fetch(`/api/opportunities/${id}`, { method: 'DELETE' })
    fetchOpportunities()
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="案件を検索..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400 shrink-0" />
          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1) }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {categoryOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1) }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse h-36" />
          ))}
        </div>
      ) : opportunities.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg font-medium">案件が見つかりません</p>
          <p className="text-sm mt-1">「案件登録」から新しい案件を追加してください。</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
            {opportunities.map((op) => (
              <OpportunityCard key={op.id} opportunity={op} onDelete={handleDelete} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm text-gray-600">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg border border-gray-300 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
