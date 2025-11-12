import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

// Força rota dinâmica (não gera durante build)
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    // Verifica variáveis de ambiente
    const stripeKey = process.env.STRIPE_SECRET_KEY
    const appUrl = process.env.NEXT_PUBLIC_APP_URL

    if (!stripeKey) {
      return NextResponse.json(
        { error: 'Configuração do Stripe não encontrada' },
        { status: 500 }
      )
    }

    // Inicializa Stripe apenas em runtime
    const stripe = new Stripe(stripeKey, {
      apiVersion: '2024-11-20.acacia',
    })

    const { customerId } = await request.json()

    if (!customerId) {
      return NextResponse.json(
        { error: 'ID do cliente é obrigatório' },
        { status: 400 }
      )
    }

    // Cria sessão do portal do cliente
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${appUrl || 'http://localhost:3000'}/dashboard`,
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Erro ao criar portal:', error)
    return NextResponse.json(
      { error: 'Erro ao criar portal do cliente' },
      { status: 500 }
    )
  }
}
