import { redirect, notFound } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabaseServer'
import Navbar from '@/components/Navbar'
import OpportunityForm from '@/components/OpportunityForm'
import { Pencil } from 'lucide-react'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditOpportunityPage({ params }: Props) {
  const { id } = await params
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const { data: opportunity, error } = await supabase
    .from('opportunities')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !opportunity) notFound()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userEmail={user.email} userAvatar={user.user_metadata?.avatar_url} />

      <main className="max-w-2xl mx-auto px-4 py-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Pencil size={20} className="text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">案件編集</h1>
            <p className="text-sm text-gray-500">案件情報を更新します</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <OpportunityForm initial={opportunity} opportunityId={id} />
        </div>
      </main>
    </div>
  )
}
