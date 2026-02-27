'use client'

import Link from 'next/link'
import { Opportunity, OpportunityCategory, OpportunityStatus } from '@/types'
import { Pencil, Trash2, TrendingUp } from 'lucide-react'

const categoryLabels: Record<OpportunityCategory, string> = {
  freelance: 'フリーランス',
  investment: '投資',
  side_business: '副業',
  affiliate: 'アフィリエイト',
  content: 'コンテンツ',
  other: 'その他',
}

const statusConfig: Record<OpportunityStatus, { label: string; className: string }> = {
  active: { label: '進行中', className: 'bg-emerald-100 text-emerald-700' },
  paused: { label: '一時停止', className: 'bg-yellow-100 text-yellow-700' },
  completed: { label: '完了', className: 'bg-blue-100 text-blue-700' },
  cancelled: { label: 'キャンセル', className: 'bg-red-100 text-red-700' },
}

interface OpportunityCardProps {
  opportunity: Opportunity
  onDelete: (id: string) => void
}

export default function OpportunityCard({ opportunity, onDelete }: OpportunityCardProps) {
  const status = statusConfig[opportunity.status]

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${status.className}`}>
              {status.label}
            </span>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              {categoryLabels[opportunity.category]}
            </span>
          </div>
          <h3 className="font-semibold text-gray-800 truncate">{opportunity.title}</h3>
          {opportunity.description && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{opportunity.description}</p>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Link
            href={`/opportunities/${opportunity.id}/edit`}
            className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
          >
            <Pencil size={16} />
          </Link>
          <button
            onClick={() => onDelete(opportunity.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-emerald-600">
        <TrendingUp size={16} />
        <span className="text-sm font-semibold">
          予想収益: ¥{opportunity.projected_revenue.toLocaleString()}
        </span>
      </div>
    </div>
  )
}
