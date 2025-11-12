// Agregador de dados de múltiplos exchanges
import { getTicker, getKlines, POPULAR_SYMBOLS, formatSymbol } from './binance'
import { generateSignal } from './indicators'

export interface MarketSignal {
  symbol: string
  displayName: string
  signal: 'COMPRA' | 'VENDA' | 'NEUTRO'
  strength: number
  price: string
  change: string
  changePercent: string
  trend: 'up' | 'down' | 'neutral'
  volume: string
  analysis: string
  rsi: number
  lastUpdate: Date
}

/**
 * Busca sinais para uma lista de símbolos
 */
export async function getMarketSignals(symbols: string[]): Promise<MarketSignal[]> {
  const signals: MarketSignal[] = []

  for (const symbol of symbols) {
    try {
      // Busca dados de preço e volume
      const ticker = await getTicker(symbol)
      
      // Busca dados históricos para análise técnica
      const klines = await getKlines(symbol, '1h', 100)
      
      // Gera sinal baseado em indicadores técnicos
      const analysis = generateSignal(klines)

      const changePercent = parseFloat(ticker.priceChangePercent)
      
      signals.push({
        symbol,
        displayName: formatSymbol(symbol),
        signal: analysis.signal,
        strength: analysis.strength,
        price: parseFloat(ticker.price).toFixed(symbol.includes('BTC') ? 2 : 4),
        change: ticker.priceChange,
        changePercent: `${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(2)}%`,
        trend: changePercent > 0.5 ? 'up' : changePercent < -0.5 ? 'down' : 'neutral',
        volume: `$${(parseFloat(ticker.quoteVolume) / 1000000).toFixed(2)}M`,
        analysis: analysis.analysis,
        rsi: analysis.rsi,
        lastUpdate: new Date()
      })
    } catch (error) {
      console.error(`Erro ao processar ${symbol}:`, error)
    }
  }

  return signals
}

/**
 * Busca sinais por categoria de mercado
 */
export async function getSignalsByMarket(market: 'crypto' | 'forex' | 'commodities'): Promise<MarketSignal[]> {
  const symbols = POPULAR_SYMBOLS[market] || POPULAR_SYMBOLS.crypto
  return getMarketSignals(symbols)
}

/**
 * Calcula estatísticas do dashboard
 */
export function calculateDashboardStats(signals: MarketSignal[]) {
  const activeSignals = signals.filter(s => s.signal !== 'NEUTRO').length
  const buySignals = signals.filter(s => s.signal === 'COMPRA').length
  const sellSignals = signals.filter(s => s.signal === 'VENDA').length
  
  const avgStrength = signals.reduce((acc, s) => acc + s.strength, 0) / signals.length
  const successRate = Math.round(avgStrength)

  const strongSignals = signals.filter(s => s.strength >= 70).length

  return {
    activeSignals,
    buySignals,
    sellSignals,
    successRate,
    strongSignals,
    totalMonitored: signals.length
  }
}

/**
 * Formata número grande para exibição
 */
export function formatLargeNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return num.toString()
}

/**
 * Cache simples para evitar muitas requisições
 */
const cache = new Map<string, { data: MarketSignal[], timestamp: number }>()
const CACHE_DURATION = 60000 // 1 minuto

export async function getCachedSignals(market: string): Promise<MarketSignal[]> {
  const cached = cache.get(market)
  const now = Date.now()

  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    return cached.data
  }

  const data = await getSignalsByMarket(market as any)
  cache.set(market, { data, timestamp: now })
  return data
}
