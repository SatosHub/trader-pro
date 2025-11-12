import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos para o banco de dados
export interface UserSubscription {
  id: string
  user_id: string
  stripe_customer_id: string
  stripe_subscription_id: string
  status: 'active' | 'canceled' | 'past_due' | 'trialing'
  current_period_end: string
  created_at: string
  updated_at: string
}

// Verificar se usuário tem assinatura ativa
export async function checkUserSubscription(userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .single()

    if (error) {
      console.error('Erro ao verificar assinatura:', error)
      return false
    }

    // Verifica se a assinatura ainda está válida
    if (data && new Date(data.current_period_end) > new Date()) {
      return true
    }

    return false
  } catch (error) {
    console.error('Erro ao verificar assinatura:', error)
    return false
  }
}

// Obter dados da assinatura do usuário
export async function getUserSubscription(userId: string): Promise<UserSubscription | null> {
  try {
    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error) {
      console.error('Erro ao obter assinatura:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Erro ao obter assinatura:', error)
    return null
  }
}
