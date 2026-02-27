import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabaseServer'
import Navbar from '@/components/Navbar'
import SummaryCard from '@/components/SummaryCard'
import DashboardClient from './DashboardClient'
import { TrendingUp, Briefcase, CheckCircle, PlusCircle, BarChart2 } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  // サマリデータ取得
  const { data: opportunities } = await supabase
    .from('opportunities')
    .select('*')
    .eq('user_id', user.id)

  const total = opportunities?.length ?? 0
  const active = opportunities?.filter((o) => o.status === 'active').length ?? 0
  const totalRevenue = opportunities?.reduce((s, o) => s + (o.projected_revenue ?? 0), 0) ?? 0
  const completedRevenue =
    opportunities
      ?.filter((o) => o.status === 'completed')
      .reduce((s, o) => s + (o.projected_revenue ?? 0), 0) ?? 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userEmail={user.email} userAvatar={user.user_metadata?.avatar_url} />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">ダッシュボード</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              こんにちは、{user.user_metadata?.full_name ?? user.email} さん
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/analytics"
              className="flex items-center gap-1.5 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
            >
              <BarChart2 size={16} />
              収益分析
            </Link>
            <Link
              href="/opportunities/new"
              className="flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
            >
              <PlusCircle size={16} />
              案件登録
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <SummaryCard
            title="総案件数"
            value={`${total}件`}
            icon={<Briefcase size={20} />}
            color="emerald"
          />
          <SummaryCard
            title="進行中"
            value={`${active}件`}
            icon={<TrendingUp size={20} />}
            color="blue"
          />
          <SummaryCard
            title="予想総収益"
            value={`¥${totalRevenue.toLocaleString()}`}
            icon={<TrendingUp size={20} />}
            color="purple"
          />
          <SummaryCard
            title="完了収益"
            value={`¥${completedRevenue.toLocaleString()}`}
            icon={<CheckCircle size={20} />}
            color="yellow"
          />
        </div>

        {/* Opportunity List (Client Component) */}
        <DashboardClient />
      </main>
    </div>
  )
}
