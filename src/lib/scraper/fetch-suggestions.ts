import { z } from 'zod'

const GOOGLE_SUGGEST_URL = 'https://suggestqueries.google.com/complete/search'

const suggestResponseSchema = z.tuple([
  z.string(),
  z.array(z.string()),
])

interface SuggestResult {
  query: string
  suggestions: string[]
}

function getLanguageCode(language: string): string {
  const langMap: Record<string, string> = {
    he: 'iw',
    en: 'en',
    ar: 'ar',
  }
  return langMap[language] ?? language
}

export async function fetchSuggestions(
  query: string,
  language: string
): Promise<SuggestResult> {
  const hl = getLanguageCode(language)
  const url = new URL(GOOGLE_SUGGEST_URL)
  url.searchParams.set('client', 'firefox')
  url.searchParams.set('hl', hl)
  url.searchParams.set('q', query)

  const response = await fetch(url.toString(), {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0',
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(
      `Google Suggest API error: ${response.status} ${response.statusText}`
    )
  }

  const data = await response.json()

  if (!Array.isArray(data) || !Array.isArray(data[1])) {
    throw new Error(`Unexpected response format: ${JSON.stringify(data)}`)
  }

  return {
    query,
    suggestions: data[1] as string[],
  }
}

export function generatePrefixes(seed: string, language: string): string[] {
  const prefixes = [seed]

  if (language === 'he') {
    const hebrewLetters = 'אבגדהוזחטיכלמנסעפצקרשת'.split('')
    for (const letter of hebrewLetters) {
      prefixes.push(`${seed} ${letter}`)
    }

    const questionPrefixes = ['איך', 'מה', 'למה', 'מתי', 'איפה', 'מי', 'איזה']
    for (const qp of questionPrefixes) {
      prefixes.push(`${qp} ${seed}`)
    }
  }

  if (language === 'en') {
    const letters = 'abcdefghijklmnopqrstuvwxyz'.split('')
    for (const letter of letters) {
      prefixes.push(`${seed} ${letter}`)
    }

    const questionPrefixes = ['how', 'what', 'why', 'when', 'where', 'who', 'which']
    for (const qp of questionPrefixes) {
      prefixes.push(`${qp} ${seed}`)
    }
  }

  return prefixes
}

export async function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function fetchWithRetry(
  query: string,
  language: string,
  maxRetries = 3
): Promise<SuggestResult> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fetchSuggestions(query, language)
    } catch (error) {
      if (attempt === maxRetries - 1) throw error
      const backoffMs = Math.pow(2, attempt) * 1000
      console.warn(
        `Retry ${attempt + 1}/${maxRetries} for "${query}" after ${backoffMs}ms`
      )
      await delay(backoffMs)
    }
  }
  throw new Error('Unreachable')
}
