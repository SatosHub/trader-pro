// Indicadores técnicos para análise de mercado
import { BinanceKline } from './binance'

/**
 * Calcula RSI (Relative Strength Index)
 * RSI > 70 = sobrecomprado (possível venda)
 * RSI < 30 = sobrevendido (possível compra)
 */
export function calculateRSI(closes: number[], period: number = 14): number {
  if (closes.length < period + 1) return 50

  let gains = 0
  let losses = 0

  // Calcula ganhos e perdas iniciais
  for (let i = 1; i <= period; i++) {
    const change = closes[i] - closes[i - 1]
    if (change > 0) gains += change
    else losses += Math.abs(change)
  }

  let avgGain = gains / period
  let avgLoss = losses / period

  // Calcula RSI usando médias móveis exponenciais
  for (let i = period + 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1]
    if (change > 0) {
      avgGain = (avgGain * (period - 1) + change) / period
      avgLoss = (avgLoss * (period - 1)) / period
    } else {
      avgGain = (avgGain * (period - 1)) / period
      avgLoss = (avgLoss * (period - 1) + Math.abs(change)) / period
    }
  }

  if (avgLoss === 0) return 100
  const rs = avgGain / avgLoss
  return 100 - (100 / (1 + rs))
}

/**
 * Calcula EMA (Exponential Moving Average)
 */
export function calculateEMA(values: number[], period: number): number[] {
  if (values.length < period) return values

  const k = 2 / (period + 1)
  const ema: number[] = []
  
  // Primeira EMA é uma SMA
  let sum = 0
  for (let i = 0; i < period; i++) {
    sum += values[i]
  }
  ema.push(sum / period)

  // Calcula EMAs subsequentes
  for (let i = period; i < values.length; i++) {
    ema.push(values[i] * k + ema[ema.length - 1] * (1 - k))
  }

  return ema
}

/**
 * Calcula MACD (Moving Average Convergence Divergence)
 * Retorna: { macd, signal, histogram }
 */
export function calculateMACD(closes: number[]) {
  const ema12 = calculateEMA(closes, 12)
  const ema26 = calculateEMA(closes, 26)
  
  const macdLine: number[] = []
  const startIndex = 26 - 12
  
  for (let i = startIndex; i < ema12.length; i++) {
    macdLine.push(ema12[i] - ema26[i - startIndex])
  }
  
  const signalLine = calculateEMA(macdLine, 9)
  const histogram: number[] = []
  
  for (let i = 0; i < signalLine.length; i++) {
    histogram.push(macdLine[i + (macdLine.length - signalLine.length)] - signalLine[i])
  }
  
  return {
    macd: macdLine[macdLine.length - 1] || 0,
    signal: signalLine[signalLine.length - 1] || 0,
    histogram: histogram[histogram.length - 1] || 0
  }
}

/**
 * Calcula Bollinger Bands
 * Retorna: { upper, middle, lower }
 */
export function calculateBollingerBands(closes: number[], period: number = 20, stdDev: number = 2) {
  if (closes.length < period) {
    const avg = closes.reduce((a, b) => a + b, 0) / closes.length
    return { upper: avg, middle: avg, lower: avg }
  }

  // Calcula SMA (middle band)
  const slice = closes.slice(-period)
  const middle = slice.reduce((a, b) => a + b, 0) / period

  // Calcula desvio padrão
  const squaredDiffs = slice.map(val => Math.pow(val - middle, 2))
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period
  const standardDeviation = Math.sqrt(variance)

  return {
    upper: middle + (standardDeviation * stdDev),
    middle: middle,
    lower: middle - (standardDeviation * stdDev)
  }
}

/**
 * Detecta padrão de tendência
 */
export function detectTrend(closes: number[]): 'bullish' | 'bearish' | 'neutral' {
  if (closes.length < 10) return 'neutral'

  const recent = closes.slice(-10)
  const ema5 = calculateEMA(recent, 5)
  const ema10 = calculateEMA(recent, 10)

  const currentEma5 = ema5[ema5.length - 1]
  const currentEma10 = ema10[ema10.length - 1]

  if (currentEma5 > currentEma10 * 1.01) return 'bullish'
  if (currentEma5 < currentEma10 * 0.99) return 'bearish'
  return 'neutral'
}

/**
 * Calcula força do sinal (0-100)
 */
export function calculateSignalStrength(
  rsi: number,
  macd: { macd: number; signal: number; histogram: number },
  trend: 'bullish' | 'bearish' | 'neutral',
  currentPrice: number,
  bollingerBands: { upper: number; middle: number; lower: number }
): number {
  let strength = 50 // Base neutra

  // RSI contribui até 25 pontos
  if (rsi < 30) strength += 25 // Sobrevendido = forte compra
  else if (rsi > 70) strength += 25 // Sobrecomprado = forte venda
  else if (rsi >= 40 && rsi <= 60) strength += 10 // Zona neutra

  // MACD contribui até 25 pontos
  if (macd.histogram > 0) strength += 15
  if (macd.macd > macd.signal) strength += 10

  // Tendência contribui até 20 pontos
  if (trend === 'bullish') strength += 20
  else if (trend === 'bearish') strength += 20
  else strength += 5

  // Bollinger Bands contribui até 15 pontos
  const bbPosition = (currentPrice - bollingerBands.lower) / (bollingerBands.upper - bollingerBands.lower)
  if (bbPosition < 0.2 || bbPosition > 0.8) strength += 15
  else if (bbPosition >= 0.4 && bbPosition <= 0.6) strength += 8

  return Math.min(100, Math.max(0, strength))
}

/**
 * Gera sinal de trading baseado em indicadores
 */
export function generateSignal(klines: BinanceKline[]): {
  signal: 'COMPRA' | 'VENDA' | 'NEUTRO'
  strength: number
  rsi: number
  macd: { macd: number; signal: number; histogram: number }
  trend: 'bullish' | 'bearish' | 'neutral'
  analysis: string
} {
  const closes = klines.map(k => parseFloat(k.close))
  const currentPrice = closes[closes.length - 1]

  const rsi = calculateRSI(closes)
  const macd = calculateMACD(closes)
  const trend = detectTrend(closes)
  const bb = calculateBollingerBands(closes)

  const strength = calculateSignalStrength(rsi, macd, trend, currentPrice, bb)

  let signal: 'COMPRA' | 'VENDA' | 'NEUTRO' = 'NEUTRO'
  let analysis = ''

  // Lógica de decisão
  if (rsi < 30 && macd.histogram > 0 && trend === 'bullish') {
    signal = 'COMPRA'
    analysis = 'RSI sobrevendido + MACD positivo + tendência de alta'
  } else if (rsi > 70 && macd.histogram < 0 && trend === 'bearish') {
    signal = 'VENDA'
    analysis = 'RSI sobrecomprado + MACD negativo + tendência de baixa'
  } else if (rsi < 35 && currentPrice < bb.lower) {
    signal = 'COMPRA'
    analysis = 'RSI baixo + preço abaixo da banda inferior'
  } else if (rsi > 65 && currentPrice > bb.upper) {
    signal = 'VENDA'
    analysis = 'RSI alto + preço acima da banda superior'
  } else if (macd.histogram > 0 && trend === 'bullish') {
    signal = 'COMPRA'
    analysis = 'MACD positivo com tendência de alta'
  } else if (macd.histogram < 0 && trend === 'bearish') {
    signal = 'VENDA'
    analysis = 'MACD negativo com tendência de baixa'
  } else {
    analysis = 'Mercado em consolidação - aguardar melhor momento'
  }

  return { signal, strength, rsi, macd, trend, analysis }
}
