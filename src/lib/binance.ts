// Cliente para API pública da Binance
// Documentação: https://binance-docs.github.io/apidocs/spot/en/

export interface BinanceTicker {
  symbol: string
  price: string
  priceChange: string
  priceChangePercent: string
  highPrice: string
  lowPrice: string
  volume: string
  quoteVolume: string
}

export interface BinanceKline {
  openTime: number
  open: string
  high: string
  low: string
  close: string
  volume: string
  closeTime: number
  quoteVolume: string
  trades: number
  takerBuyBaseVolume: string
  takerBuyQuoteVolume: string
}

const BINANCE_API = 'https://api.binance.com/api/v3'

/**
 * Busca preço atual e estatísticas de 24h para um símbolo
 */
export async function getTicker(symbol: string): Promise<BinanceTicker> {
  try {
    const response = await fetch(`${BINANCE_API}/ticker/24hr?symbol=${symbol}`)
    if (!response.ok) throw new Error('Falha ao buscar ticker')
    return await response.json()
  } catch (error) {
    console.error(`Erro ao buscar ticker ${symbol}:`, error)
    throw error
  }
}

/**
 * Busca múltiplos tickers de uma vez
 */
export async function getMultipleTickers(symbols: string[]): Promise<BinanceTicker[]> {
  try {
    const response = await fetch(`${BINANCE_API}/ticker/24hr`)
    if (!response.ok) throw new Error('Falha ao buscar tickers')
    const allTickers: BinanceTicker[] = await response.json()
    return allTickers.filter(ticker => symbols.includes(ticker.symbol))
  } catch (error) {
    console.error('Erro ao buscar múltiplos tickers:', error)
    throw error
  }
}

/**
 * Busca dados históricos (candlesticks) para análise técnica
 * @param symbol - Par de trading (ex: BTCUSDT)
 * @param interval - Intervalo (1m, 5m, 15m, 1h, 4h, 1d)
 * @param limit - Quantidade de candles (max 1000)
 */
export async function getKlines(
  symbol: string,
  interval: '1m' | '5m' | '15m' | '1h' | '4h' | '1d' = '1h',
  limit: number = 100
): Promise<BinanceKline[]> {
  try {
    const response = await fetch(
      `${BINANCE_API}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`
    )
    if (!response.ok) throw new Error('Falha ao buscar klines')
    const data = await response.json()
    
    return data.map((k: any[]) => ({
      openTime: k[0],
      open: k[1],
      high: k[2],
      low: k[3],
      close: k[4],
      volume: k[5],
      closeTime: k[6],
      quoteVolume: k[7],
      trades: k[8],
      takerBuyBaseVolume: k[9],
      takerBuyQuoteVolume: k[10]
    }))
  } catch (error) {
    console.error(`Erro ao buscar klines ${symbol}:`, error)
    throw error
  }
}

/**
 * Símbolos populares por categoria
 */
export const POPULAR_SYMBOLS = {
  crypto: [
    'BTCUSDT',  // Bitcoin
    'ETHUSDT',  // Ethereum
    'BNBUSDT',  // Binance Coin
    'SOLUSDT',  // Solana
    'XRPUSDT',  // Ripple
    'ADAUSDT',  // Cardano
    'DOGEUSDT', // Dogecoin
    'MATICUSDT' // Polygon
  ],
  forex: [
    'EURUSDT',  // EUR/USD proxy
    'GBPUSDT',  // GBP/USD proxy
  ],
  commodities: [
    'BTCUSDT',  // Ouro digital
  ]
}

/**
 * Formata símbolo para exibição amigável
 */
export function formatSymbol(symbol: string): string {
  return symbol
    .replace('USDT', '/USDT')
    .replace('BTC', 'BTC/')
    .replace('ETH', 'ETH/')
}

/**
 * Verifica se mercado está aberto (Binance opera 24/7)
 */
export function isMarketOpen(): boolean {
  return true // Cripto opera 24/7
}
