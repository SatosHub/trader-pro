import { loadStripe } from '@stripe/stripe-js'

// Inicializa o Stripe com sua chave pública
export const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

// Preço da assinatura mensal (R$ 29,90)
export const SUBSCRIPTION_PRICE_ID = process.env.NEXT_PUBLIC_STRIPE_PRICE_ID!

// Função para criar sessão de checkout
export async function createCheckoutSession(userId: string, userEmail: string) {
  try {
    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        userEmail,
      }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error || 'Erro ao criar sessão de checkout')
    }

    return data
  } catch (error) {
    console.error('Erro ao criar checkout:', error)
    throw error
  }
}

// Função para criar portal de gerenciamento de assinatura
export async function createCustomerPortalSession(customerId: string) {
  try {
    const response = await fetch('/api/create-portal-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customerId,
      }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error || 'Erro ao criar portal')
    }

    return data
  } catch (error) {
    console.error('Erro ao criar portal:', error)
    throw error
  }
}
