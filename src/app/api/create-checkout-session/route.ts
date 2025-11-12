import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

// Força rota dinâmica (não gera durante build)
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    // Verifica variáveis de ambiente
    const stripeKey = process.env.STRIPE_SECRET_KEY
    const priceId = process.env.NEXT_PUBLIC_STRIPE_PRICE_ID
    const appUrl = process.env.NEXT_PUBLIC_APP_URL

    if (!stripeKey) {
      return NextResponse.json(
        { error: 'Configuração do Stripe não encontrada' },
        { status: 500 }
      )
    }

    if (!priceId) {
      return NextResponse.json(
        { error: 'ID do preço não configurado' },
        { status: 500 }
      )
    }

    // Inicializa Stripe apenas em runtime
    const stripe = new Stripe(stripeKey, {
      apiVersion: '2024-11-20.acacia',
    })

    const { userId, userEmail } = await request.json()

    if (!userId || !userEmail) {
      return NextResponse.json(
        { error: 'Dados do usuário são obrigatórios' },
        { status: 400 }
      )
    }

    // Cria a sessão de checkout do Stripe
    const session = await stripe.checkout.sessions.create({
      customer_email: userEmail,
      client_reference_id: userId,
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${appUrl || 'http://localhost:3000'}/dashboard?success=true`,
      cancel_url: `${appUrl || 'http://localhost:3000'}/?canceled=true`,
      metadata: {
        userId,
      },
      subscription_data: {
        metadata: {
          userId,
        },
      },
    })

    return NextResponse.json({ sessionId: session.id, url: session.url })
  } catch (error) {
    console.error('Erro ao criar sessão de checkout:', error)
    return NextResponse.json(
      { error: 'Erro ao criar sessão de checkout' },
      { status: 500 }
    )
  }
}
