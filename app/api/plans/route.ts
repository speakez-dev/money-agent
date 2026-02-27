import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabaseServer'

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const opportunityId = searchParams.get('opportunity_id')

  let query = supabase
    .from('plans')
    .select('*, opportunity:opportunities(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (opportunityId) {
    query = query.eq('opportunity_id', opportunityId)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ data })
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { opportunity_id, target_amount, start_date, end_date, notes } = body

  if (!opportunity_id || !target_amount || !start_date || !end_date) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('plans')
    .insert({
      user_id: user.id,
      opportunity_id,
      target_amount: Number(target_amount),
      start_date,
      end_date,
      notes: notes ?? null,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ data }, { status: 201 })
}
