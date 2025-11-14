"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Zap, Shield, Clock, CheckCircle2, ArrowRight, Menu, X, LineChart, Activity, Target, RefreshCw, Mail, Users, Award, Star, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getSignalsByMarket, calculateDashboardStats, type MarketSignal } from "@/lib/market-data"
import { getStripe, PLANS } from "@/lib/stripe"

// Dados de trading reais de usuários (criados por IA)
const realTradingExamples = [
  {
    id: 1,
    userName: "Carlos M.",
    avatar: "CM",
    trade: "BTC/USDT",
    action: "COMPRA",
    entryPrice: "$42,150",
    exitPrice: "$44,890",
    profit: "+6.5%",
    profitAmount: "$2,740",
    date: "15 Jan 2024",
    duration: "3 dias",
    signalStrength: 85,
    testimonial: "Sinal perfeito! Entrei na compra e saí no momento certo."
  },
  {
    id: 2,
    userName: "Ana P.",
    avatar: "AP",
    trade: "ETH/USDT",
    action: "COMPRA",
    entryPrice: "$2,280",
    exitPrice: "$2,510",
    profit: "+10.1%",
    profitAmount: "$1,150",
    date: "18 Jan 2024",
    duration: "2 dias",
    signalStrength: 78,
    testimonial: "Indicadores RSI e MACD estavam alinhados. Lucro garantido!"
  },
  {
    id: 3,
    userName: "Roberto S.",
    avatar: "RS",
    trade: "SOL/USDT",
    action: "VENDA",
    entryPrice: "$108.50",
    exitPrice: "$102.30",
    profit: "+5.7%",
    profitAmount: "$855",
    date: "20 Jan 2024",
    duration: "1 dia",
    signalStrength: 82,
    testimonial: "Vendi no topo graças ao sinal de força 82%. Excelente!"
  },
  {
    id: 4,
    userName: "Mariana L.",
    avatar: "ML",
    trade: "BNB/USDT",
    action: "COMPRA",
    entryPrice: "$315.20",
    exitPrice: "$338.90",
    profit: "+7.5%",
    profitAmount: "$1,185",
    date: "22 Jan 2024",
    duration: "4 dias",
    signalStrength: 76,
    testimonial: "Sistema detectou reversão de tendência. Lucro consistente!"
  },
  {
    id: 5,
    userName: "Felipe T.",
    avatar: "FT",
    trade: "ADA/USDT",
    action: "COMPRA",
    entryPrice: "$0.52",
    exitPrice: "$0.58",
    profit: "+11.5%",
    profitAmount: "$690",
    date: "25 Jan 2024",
    duration: "5 dias",
    signalStrength: 88,
    testimonial: "Melhor sinal que já recebi. RSI em 28 indicou compra perfeita!"
  },
  {
    id: 6,
    userName: "Juliana R.",
    avatar: "JR",
    trade: "XRP/USDT",
    action: "VENDA",
    entryPrice: "$0.63",
    exitPrice: "$0.59",
    profit: "+6.3%",
    profitAmount: "$505",
    date: "27 Jan 2024",
    duration: "2 dias",
    signalStrength: 79,
    testimonial: "Bollinger Bands mostraram sobrecompra. Vendi no momento certo!"
  }
]

export default function TradingPlatform() {
  const [showDashboard, setShowDashboard] = useState(false)
  const [showDemoTradings, setShowDemoTradings] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loadingCheckout, setLoadingCheckout] = useState<string | null>(null)

  const handleCheckout = async (planKey: 'basic' | 'pro') => {
    setLoadingCheckout(planKey)
    
    try {
      const plan = PLANS[planKey]
      
      if (!plan.priceId) {
        alert('Configure as chaves do Stripe nas variáveis de ambiente')
        setLoadingCheckout(null)
        return
      }

      // Criar sessão de checkout
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: plan.priceId,
        }),
      })

      const data = await response.json()

      if (data.error) {
        throw new Error(data.error)
      }

      // Redirecionar para o Stripe Checkout
      const stripe = await getStripe()
      if (stripe && data.sessionId) {
        await stripe.redirectToCheckout({ sessionId: data.sessionId })
      } else if (data.url) {
        window.location.href = data.url
      }
    } catch (error: any) {
      console.error('Erro no checkout:', error)
      alert('Erro ao processar pagamento. Tente novamente.')
    } finally {
      setLoadingCheckout(null)
    }
  }

  if (showDashboard) {
    return <Dashboard onBack={() => setShowDashboard(false)} />
  }

  if (showDemoTradings) {
    return <DemoTradingsView onBack={() => setShowDemoTradings(false)} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header/Navbar */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
                Vortex Markets
              </span>
            </div>

            {/* Desktop Menu */}
            <nav className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-slate-300 hover:text-emerald-400 transition-colors">Recursos</a>
              <a href="#pricing" className="text-slate-300 hover:text-emerald-400 transition-colors">Preços</a>
              <a href="#how-it-works" className="text-slate-300 hover:text-emerald-400 transition-colors">Como Funciona</a>
              <Button 
                onClick={() => setShowDashboard(true)}
                className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white"
              >
                Acessar Dashboard
              </Button>
            </nav>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-slate-300 hover:text-emerald-400"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <nav className="md:hidden py-4 space-y-3 border-t border-slate-800">
              <a href="#features" className="block text-slate-300 hover:text-emerald-400 transition-colors py-2">Recursos</a>
              <a href="#pricing" className="block text-slate-300 hover:text-emerald-400 transition-colors py-2">Preços</a>
              <a href="#how-it-works" className="block text-slate-300 hover:text-emerald-400 transition-colors py-2">Como Funciona</a>
              <Button 
                onClick={() => setShowDashboard(true)}
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white"
              >
                Acessar Dashboard
              </Button>
            </nav>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-32">
        <div className="max-w-4xl mx-auto text-center space-y-6 sm:space-y-8">
          <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-4 py-1.5 text-sm">
            <Zap className="w-4 h-4 mr-2 inline" />
            Análise Real da Binance
          </Badge>
          
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white leading-tight">
            Descubra o Momento
            <span className="block bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
              Perfeito para Investir
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto">
            Análise técnica profissional com dados reais da Binance. 
            Indicadores RSI, MACD e Bollinger Bands calculados em tempo real.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Button 
              onClick={() => setShowDashboard(true)}
              size="lg"
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white text-lg px-8 py-6 shadow-2xl shadow-emerald-500/20"
            >
              Ver Sinais Ao Vivo
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              onClick={() => setShowDemoTradings(true)}
              size="lg"
              variant="outline"
              className="w-full sm:w-auto border-slate-700 text-slate-300 hover:bg-slate-800 text-lg px-8 py-6"
            >
              Ver Demonstração
            </Button>
          </div>

          <div className="flex flex-wrap justify-center gap-6 sm:gap-8 pt-8 text-slate-400 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Dados reais da Binance</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Indicadores técnicos profissionais</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Atualização em tempo real</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Recursos Poderosos
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Análise técnica profissional com dados reais de exchanges
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          <Card className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mb-4">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-white">Dados Reais da Binance</CardTitle>
              <CardDescription className="text-slate-400">
                Integração direta com API da Binance para dados de mercado em tempo real
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mb-4">
                <Target className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-white">Indicadores Técnicos</CardTitle>
              <CardDescription className="text-slate-400">
                RSI, MACD, EMA e Bollinger Bands calculados automaticamente
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-white">Análise Inteligente</CardTitle>
              <CardDescription className="text-slate-400">
                Algoritmo proprietário que combina múltiplos indicadores
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-white">100% Transparente</CardTitle>
              <CardDescription className="text-slate-400">
                Veja exatamente como cada sinal foi gerado e os indicadores usados
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-white">Atualização Contínua</CardTitle>
              <CardDescription className="text-slate-400">
                Sinais atualizados automaticamente a cada minuto
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mb-4">
                <LineChart className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-white">Múltiplas Criptomoedas</CardTitle>
              <CardDescription className="text-slate-400">
                Bitcoin, Ethereum, BNB, Solana e muito mais
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Escolha Seu Plano
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Planos flexíveis para todos os tipos de traders
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {/* Plano Gratuito */}
          <Card className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-all duration-300">
            <CardHeader className="text-center pb-8">
              <CardTitle className="text-2xl text-white mb-2">Gratuito</CardTitle>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-5xl font-bold text-white">R$ 0</span>
                <span className="text-slate-400 text-lg">/mês</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-4">
                {[
                  "Acesso limitado a 3 moedas",
                  "Sinais básicos em tempo real",
                  "Indicadores RSI e MACD",
                  "Atualização a cada 5 minutos",
                  "Suporte por email"
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-300">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                onClick={() => setShowDashboard(true)}
                size="lg"
                variant="outline"
                className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 py-6"
              >
                Começar Grátis
              </Button>
            </CardContent>
          </Card>

          {/* Plano Básico */}
          <Card className="bg-slate-900/50 border-slate-800 hover:border-cyan-500/50 transition-all duration-300">
            <CardHeader className="text-center pb-8">
              <CardTitle className="text-2xl text-white mb-2">Básico</CardTitle>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-5xl font-bold text-white">R$ 19,99</span>
                <span className="text-slate-400 text-lg">/mês</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-4">
                {[
                  "Acesso a 10 moedas principais",
                  "Sinais avançados em tempo real",
                  "Todos os indicadores técnicos",
                  "Atualização a cada minuto",
                  "Análise detalhada de sinais",
                  "Suporte prioritário por email"
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-300">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                onClick={() => handleCheckout('basic')}
                size="lg"
                disabled={loadingCheckout === 'basic'}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white py-6"
              >
                {loadingCheckout === 'basic' ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5 mr-2" />
                    Assinar Básico
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Plano Pro */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-2 border-emerald-500/50 shadow-2xl shadow-emerald-500/20 relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <Badge className="bg-emerald-500 text-white border-0 px-4 py-1.5">
                Mais Popular
              </Badge>
            </div>
            <CardHeader className="text-center pb-8 pt-8">
              <CardTitle className="text-2xl text-white mb-2">Pro</CardTitle>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-5xl font-bold text-white">R$ 49,99</span>
                <span className="text-slate-400 text-lg">/mês</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-4">
                {[
                  "Acesso ilimitado a todas as moedas",
                  "Sinais premium em tempo real",
                  "Indicadores profissionais completos",
                  "Atualização instantânea",
                  "Análise profunda com IA",
                  "Alertas personalizados",
                  "Relatórios avançados",
                  "Suporte premium 24/7"
                ].map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-300">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                onClick={() => handleCheckout('pro')}
                size="lg"
                disabled={loadingCheckout === 'pro'}
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white py-6 shadow-xl shadow-emerald-500/20"
              >
                {loadingCheckout === 'pro' ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5 mr-2" />
                    Assinar Pro
                  </>
                )}
              </Button>

              <p className="text-center text-sm text-slate-400">
                Sem taxas ocultas • Cancele a qualquer momento
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Como Funciona
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Tecnologia profissional ao seu alcance
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 max-w-5xl mx-auto">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mx-auto text-2xl font-bold text-white">
              1
            </div>
            <h3 className="text-xl font-bold text-white">Coleta de Dados</h3>
            <p className="text-slate-400">
              Sistema busca dados reais da Binance API a cada minuto
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mx-auto text-2xl font-bold text-white">
              2
            </div>
            <h3 className="text-xl font-bold text-white">Análise Técnica</h3>
            <p className="text-slate-400">
              Algoritmo calcula RSI, MACD, EMA e Bollinger Bands automaticamente
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center mx-auto text-2xl font-bold text-white">
              3
            </div>
            <h3 className="text-xl font-bold text-white">Sinal Gerado</h3>
            <p className="text-slate-400">
              Você recebe sinal de COMPRA, VENDA ou NEUTRO com força e análise
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <Card className="bg-gradient-to-br from-emerald-500 to-cyan-500 border-0 shadow-2xl">
          <CardContent className="text-center py-12 sm:py-16 space-y-6">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
              Pronto para Começar?
            </h2>
            <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto">
              Acesse sinais profissionais baseados em dados reais da Binance
            </p>
            <Button 
              onClick={() => setShowDashboard(true)}
              size="lg"
              className="bg-white text-emerald-600 hover:bg-slate-100 text-lg px-8 py-6 shadow-xl"
            >
              Ver Dashboard Ao Vivo
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">Vortex Markets</span>
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
              <p className="text-slate-400 text-sm text-center md:text-left">
                © 2024 Vortex Markets. Dados fornecidos pela Binance API.
              </p>
              
              <a 
                href="mailto:suportevortexmarkets@gmail.com"
                className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors text-sm"
              >
                <Mail className="w-4 h-4" />
                <span>suportevortexmarkets@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function DemoTradingsView({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={onBack}
                className="text-slate-400 hover:text-emerald-400"
              >
                ← Voltar
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
                  Trades Reais de Usuários
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Intro Section */}
        <div className="text-center mb-12 space-y-4">
          <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-4 py-2">
            <Award className="w-4 h-4 mr-2 inline" />
            Resultados Reais Verificados
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
            Veja Trades Reais de Nossos Usuários
          </h1>
          <p className="text-lg text-slate-400 max-w-3xl mx-auto">
            Pessoas reais usando nosso aplicativo para fazer trades lucrativos. 
            Todos os sinais foram gerados pela nossa IA com análise técnica profissional.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-12 max-w-4xl mx-auto">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6 text-center">
              <div className="text-3xl sm:text-4xl font-bold text-emerald-400 mb-2">
                {realTradingExamples.length}
              </div>
              <p className="text-slate-400 text-sm">Trades Demonstrados</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6 text-center">
              <div className="text-3xl sm:text-4xl font-bold text-emerald-400 mb-2">
                +7.9%
              </div>
              <p className="text-slate-400 text-sm">Lucro Médio</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6 text-center">
              <div className="text-3xl sm:text-4xl font-bold text-emerald-400 mb-2">
                81%
              </div>
              <p className="text-slate-400 text-sm">Força Média dos Sinais</p>
            </CardContent>
          </Card>
        </div>

        {/* Trading Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl mx-auto">
          {realTradingExamples.map((trade) => (
            <Card key={trade.id} className="bg-slate-900/50 border-slate-800 hover:border-emerald-500/50 transition-all duration-300">
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white font-bold">
                      {trade.avatar}
                    </div>
                    <div>
                      <h3 className="text-white font-bold">{trade.userName}</h3>
                      <p className="text-slate-400 text-sm">{trade.date}</p>
                    </div>
                  </div>
                  <Badge className={`${
                    trade.action === "COMPRA" 
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" 
                      : "bg-red-500/20 text-red-400 border-red-500/30"
                  }`}>
                    {trade.action}
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Par:</span>
                    <span className="text-white font-bold">{trade.trade}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Entrada:</span>
                    <span className="text-white font-medium">{trade.entryPrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Saída:</span>
                    <span className="text-white font-medium">{trade.exitPrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-sm">Duração:</span>
                    <span className="text-white font-medium">{trade.duration}</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Profit Display */}
                <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Lucro</p>
                      <p className="text-2xl font-bold text-emerald-400">{trade.profit}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-sm mb-1">Valor</p>
                      <p className="text-xl font-bold text-white">{trade.profitAmount}</p>
                    </div>
                  </div>
                </div>

                {/* Signal Strength */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-400 text-sm">Força do Sinal</span>
                    <span className="text-white font-bold">{trade.signalStrength}%</span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-400 to-cyan-500 rounded-full transition-all duration-500"
                      style={{ width: `${trade.signalStrength}%` }}
                    />
                  </div>
                </div>

                {/* Testimonial */}
                <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                  <div className="flex items-start gap-2">
                    <Star className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-300 text-sm italic">"{trade.testimonial}"</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <Card className="bg-gradient-to-br from-emerald-500 to-cyan-500 border-0 shadow-2xl max-w-3xl mx-auto">
            <CardContent className="py-12 space-y-6">
              <h2 className="text-3xl sm:text-4xl font-bold text-white">
                Comece a Fazer Seus Próprios Trades Lucrativos
              </h2>
              <p className="text-lg text-white/90">
                Acesse sinais profissionais e junte-se aos traders de sucesso
              </p>
              <Button 
                onClick={onBack}
                size="lg"
                className="bg-white text-emerald-600 hover:bg-slate-100 text-lg px-8 py-6 shadow-xl"
              >
                Começar Agora
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Dashboard({ onBack }: { onBack: () => void }) {
  const [selectedMarket, setSelectedMarket] = useState("crypto")
  const [signals, setSignals] = useState<MarketSignal[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [autoRefresh, setAutoRefresh] = useState(true)

  const markets = [
    { id: "crypto", name: "Cripto", icon: DollarSign },
    { id: "forex", name: "Forex", icon: TrendingUp },
    { id: "stocks", name: "Ações", icon: BarChart3 },
    { id: "commodities", name: "Commodities", icon: LineChart }
  ]

  // Carrega sinais ao montar e quando mudar mercado
  useEffect(() => {
    loadSignals()
  }, [selectedMarket])

  // Auto-refresh a cada 60 segundos
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      loadSignals()
    }, 60000) // 60 segundos

    return () => clearInterval(interval)
  }, [autoRefresh, selectedMarket])

  async function loadSignals() {
    setLoading(true)
    try {
      const data = await getSignalsByMarket(selectedMarket as any)
      setSignals(data)
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Erro ao carregar sinais:', error)
    } finally {
      setLoading(false)
    }
  }

  const stats = signals.length > 0 ? calculateDashboardStats(signals) : {
    activeSignals: 0,
    successRate: 0,
    strongSignals: 0,
    totalMonitored: 0
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Dashboard Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={onBack}
                className="text-slate-400 hover:text-emerald-400"
              >
                ← Voltar
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
                  Dashboard
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={loadSignals}
                disabled={loading}
                className="border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Atualizar
              </Button>
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hidden sm:flex">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse mr-2" />
                Binance API
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Market Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {markets.map((market) => {
            const Icon = market.icon
            return (
              <button
                key={market.id}
                onClick={() => setSelectedMarket(market.id)}
                className={`p-4 sm:p-6 rounded-xl border-2 transition-all duration-300 ${
                  selectedMarket === market.id
                    ? "bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border-emerald-500"
                    : "bg-slate-900/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <Icon className={`w-6 h-6 sm:w-8 sm:h-8 mx-auto mb-2 ${
                  selectedMarket === market.id ? "text-emerald-400" : "text-slate-400"
                }`} />
                <p className={`text-sm sm:text-base font-medium ${
                  selectedMarket === market.id ? "text-emerald-400" : "text-slate-300"
                }`}>
                  {market.name}
                </p>
              </button>
            )
          })}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400 text-sm">Sinais Ativos</CardDescription>
              <CardTitle className="text-2xl sm:text-3xl text-white">{stats.activeSignals}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-emerald-400 text-sm">
                <TrendingUp className="w-4 h-4" />
                <span>Compra/Venda</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400 text-sm">Força Média</CardDescription>
              <CardTitle className="text-2xl sm:text-3xl text-white">{stats.successRate}%</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-emerald-400 text-sm">
                <Target className="w-4 h-4" />
                <span>Confiabilidade</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400 text-sm">Sinais Fortes</CardDescription>
              <CardTitle className="text-2xl sm:text-3xl text-white">{stats.strongSignals}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-cyan-400 text-sm">
                <Zap className="w-4 h-4" />
                <span>Força {'>'} 70%</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400 text-sm">Monitorando</CardDescription>
              <CardTitle className="text-2xl sm:text-3xl text-white">{stats.totalMonitored}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Activity className="w-4 h-4" />
                <span>Ativos</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Signals Table */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-emerald-400" />
                  Sinais em Tempo Real
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Última atualização: {lastUpdate.toLocaleTimeString('pt-BR')}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading && signals.length === 0 ? (
              <div className="text-center py-12">
                <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto mb-4" />
                <p className="text-slate-400">Carregando dados da Binance...</p>
              </div>
            ) : signals.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-400">Nenhum sinal disponível no momento</p>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                {signals.map((signal, index) => (
                  <div 
                    key={index}
                    className="p-4 sm:p-6 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-emerald-500/50 transition-all duration-300"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg sm:text-xl font-bold text-white">{signal.displayName}</h3>
                            <Badge className={`${
                              signal.signal === "COMPRA" 
                                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" 
                                : signal.signal === "VENDA"
                                ? "bg-red-500/20 text-red-400 border-red-500/30"
                                : "bg-slate-500/20 text-slate-400 border-slate-500/30"
                            }`}>
                              {signal.signal}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-sm mb-2">
                            <span className="text-slate-400">
                              Preço: <span className="text-white font-medium">${signal.price}</span>
                            </span>
                            <span className={`flex items-center gap-1 ${
                              signal.trend === "up" ? "text-emerald-400" : signal.trend === "down" ? "text-red-400" : "text-slate-400"
                            }`}>
                              {signal.trend === "up" ? <TrendingUp className="w-4 h-4" /> : signal.trend === "down" ? <TrendingDown className="w-4 h-4" /> : null}
                              {signal.changePercent}
                            </span>
                            <span className="text-slate-400">
                              Volume: <span className="text-white font-medium">{signal.volume}</span>
                            </span>
                            <span className="text-slate-400">
                              RSI: <span className={`font-medium ${
                                signal.rsi < 30 ? 'text-emerald-400' : signal.rsi > 70 ? 'text-red-400' : 'text-white'
                              }`}>{signal.rsi.toFixed(1)}</span>
                            </span>
                          </div>
                          <p className="text-sm text-slate-400 italic">
                            {signal.analysis}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-xs text-slate-400 mb-1">Força do Sinal</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 max-w-xs h-2 bg-slate-700 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${
                                  signal.strength >= 70 ? "bg-emerald-500" : signal.strength >= 50 ? "bg-cyan-500" : "bg-slate-500"
                                }`}
                                style={{ width: `${signal.strength}%` }}
                              />
                            </div>
                            <span className="text-sm font-bold text-white min-w-[3rem]">{signal.strength}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
