import { supabase } from '../../config/supabase'

export type SiteplanLot = Record<string, any>

export async function getLotInstallments(lotId: string | number) {
  if (!lotId) return []
  const { data, error } = await supabase
    .from('payment_plans')
    .select('id, plan_name, months, margin_percent')
    .order('months', { ascending: true })
  if (error) throw error
  return (data || []).map((plan: any) => ({ id: plan.id, payment_plans: plan }))
}
