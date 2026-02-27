import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabaseServer'
import Navbar from '@/components/Navbar'
import OpportunityForm from '@/components/OpportunityForm'
import { PlusCircle } from 'lucide-react'

export default async function NewOpportunityPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userEmail={user.email} userAvatar={user.user_metadata?.avatar_url} />

      <main className="max-w-2xl mx-auto px-4 py-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="p-2 bg-emerald-100 rounded-lg">
            <PlusCircle size={20} className="text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">案件登録</h1>
            <p className="text-sm text-gray-500">新しい副業・投資案件を追加します</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <OpportunityForm />
        </div>
      </main>
    </div>
  )
}
