import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabaseServer'
import Navbar from '@/components/Navbar'
import AnalyticsClient from './AnalyticsClient'

export default async function AnalyticsPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const { data: opportunities } = await supabase
    .from('opportunities')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  const { data: plans } = await supabase
    .from('plans')
    .select('*, opportunity:opportunities(*)')
    .eq('user_id', user.id)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userEmail={user.email} userAvatar={user.user_metadata?.avatar_url} />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">収益分析</h1>
          <p className="text-sm text-gray-500 mt-0.5">案件ごとの収益シミュレーションとグラフ表示</p>
        </div>

        <AnalyticsClient
          opportunities={opportunities ?? []}
          plans={plans ?? []}
        />
      </main>
    </div>
  )
}
