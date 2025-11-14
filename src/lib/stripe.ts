import { loadStripe, Stripe } from '@stripe/stripe-js'

let stripePromise: Promise<Stripe | null>

export const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
  }
  return stripePromise
}

export const PLANS = {
  free: {
    name: 'Gratuito',
    price: 0,
    priceId: null,
    features: [
      'Acesso limitado a 3 moedas',
      'Sinais básicos em tempo real',
      'Indicadores RSI e MACD',
      'Atualização a cada 5 minutos',
      'Suporte por email'
    ]
  },
  basic: {
    name: 'Básico',
    price: 19.99,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_BASIC,
    features: [
      'Acesso a 10 moedas principais',
      'Sinais avançados em tempo real',
      'Todos os indicadores técnicos',
      'Atualização a cada minuto',
      'Análise detalhada de sinais',
      'Suporte prioritário por email'
    ]
  },
  pro: {
    name: 'Pro',
    price: 49.99,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO,
    features: [
      'Acesso ilimitado a todas as moedas',
      'Sinais premium em tempo real',
      'Indicadores profissionais completos',
      'Atualização instantânea',
      'Análise profunda com IA',
      'Alertas personalizados',
      'Relatórios avançados',
      'Suporte premium 24/7'
    ]
  }
}
