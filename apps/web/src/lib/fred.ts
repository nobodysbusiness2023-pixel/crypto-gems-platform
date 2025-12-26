/**
 * FRED (Federal Reserve Economic Data) API Integration
 * Provides access to US M2 money supply data
 */

export interface FREDObservation {
  realtime_start: string
  realtime_end: string
  date: string
  value: string
}

export interface FREDResponse {
  observations: FREDObservation[]
}

const FRED_API_BASE = 'https://api.stlouisfed.org/fred'

/**
 * Fetch observations for a specific series
 * @param seriesId - FRED series ID (e.g., 'M2SL' for M2 Money Stock)
 * @param apiKey - FRED API key
 * @param startDate - Start date in YYYY-MM-DD format (optional)
 * @param endDate - End date in YYYY-MM-DD format (optional)
 */
export async function fetchFREDSeries(
  seriesId: string,
  apiKey: string,
  startDate?: string,
  endDate?: string
): Promise<FREDObservation[]> {
  try {
    let url = `${FRED_API_BASE}/series/observations?series_id=${seriesId}&api_key=${apiKey}&file_type=json`

    if (startDate) url += `&observation_start=${startDate}`
    if (endDate) url += `&observation_end=${endDate}`

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`FRED API error: ${response.statusText}`)
    }

    const data: FREDResponse = await response.json()
    return data.observations || []
  } catch (error) {
    console.error('Error fetching FRED data:', error)
    return []
  }
}

/**
 * Fetch US M2 Money Supply data
 * @param apiKey - FRED API key
 * @param years - Number of years of historical data (default: 10)
 */
export async function fetchM2Data(apiKey: string, years: number = 10) {
  const endDate = new Date()
  const startDate = new Date()
  startDate.setFullYear(endDate.getFullYear() - years)

  const startDateStr = startDate.toISOString().split('T')[0]
  const endDateStr = endDate.toISOString().split('T')[0]

  return fetchFREDSeries('M2SL', apiKey, startDateStr, endDateStr)
}

/**
 * Parse FRED observation value to number (in billions)
 * M2SL values are in billions of dollars
 */
export function parseM2Value(observation: FREDObservation): number {
  const value = parseFloat(observation.value)
  return isNaN(value) ? 0 : value
}

/**
 * Get default placeholder data if API key is not available
 * This generates sample data for development/testing
 */
export function getPlaceholderM2Data(): FREDObservation[] {
  const data: FREDObservation[] = []
  const startDate = new Date()
  startDate.setFullYear(startDate.getFullYear() - 10)

  // Generate monthly data points
  for (let i = 0; i < 120; i++) {
    const date = new Date(startDate)
    date.setMonth(date.getMonth() + i)

    // Simulate M2 growth from $15T to $21T over 10 years with some volatility
    const baseValue = 15000 + (i * 50)
    const volatility = Math.sin(i / 12) * 500
    const value = (baseValue + volatility).toFixed(2)

    data.push({
      realtime_start: date.toISOString().split('T')[0],
      realtime_end: date.toISOString().split('T')[0],
      date: date.toISOString().split('T')[0],
      value,
    })
  }

  return data
}
