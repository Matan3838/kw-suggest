const TOKEN_URL = 'https://oauth2.googleapis.com/token'

let cachedAccessToken: { token: string; expiresAt: number } | null = null

export async function getAccessToken(): Promise<string> {
  if (cachedAccessToken && Date.now() < cachedAccessToken.expiresAt) {
    return cachedAccessToken.token
  }

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_ADS_CLIENT_ID!,
      client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET!,
      refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN!,
      grant_type: 'refresh_token',
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Failed to refresh access token: ${response.status} ${text}`)
  }

  const data = await response.json()
  cachedAccessToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  }

  return cachedAccessToken.token
}

const GOOGLE_ADS_API_VERSION = 'v20'

export async function googleAdsRequest(
  endpoint: string,
  body: Record<string, unknown>
): Promise<unknown> {
  const accessToken = await getAccessToken()

  const url = `https://googleads.googleapis.com/${GOOGLE_ADS_API_VERSION}/${endpoint}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'developer-token': process.env.GOOGLE_ADS_DEVELOPER_TOKEN!,
      'login-customer-id': process.env.GOOGLE_ADS_CUSTOMER_ID!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Google Ads API error: ${response.status} ${text}`)
  }

  return response.json()
}
