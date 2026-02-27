export type OpportunityStatus = 'active' | 'paused' | 'completed' | 'cancelled'
export type OpportunityCategory =
  | 'freelance'
  | 'investment'
  | 'side_business'
  | 'affiliate'
  | 'content'
  | 'other'

export interface User {
  id: string
  name: string
  email: string
  avatar_url: string | null
  created_at: string
}

export interface Opportunity {
  id: string
  user_id: string
  title: string
  description: string | null
  category: OpportunityCategory
  projected_revenue: number
  status: OpportunityStatus
  created_at: string
}

export interface Plan {
  id: string
  user_id: string
  opportunity_id: string
  target_amount: number
  start_date: string
  end_date: string
  notes: string | null
  created_at: string
  opportunity?: Opportunity
}

export interface DashboardSummary {
  total_opportunities: number
  active_opportunities: number
  total_projected_revenue: number
  completed_revenue: number
}
