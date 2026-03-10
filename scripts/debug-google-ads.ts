import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const ADS_BASE = 'https://googleads.googleapis.com'
const API_VERSION = 'v19'

const CLIENT_ID = process.env.GOOGLE_ADS_CLIENT_ID!
const CLIENT_SECRET = process.env.GOOGLE_ADS_CLIENT_SECRET!
const REFRESH_TOKEN = process.env.GOOGLE_ADS_REFRESH_TOKEN!
const DEV_TOKEN = process.env.GOOGLE_ADS_DEVELOPER_TOKEN!
const CUSTOMER_ID = process.env.GOOGLE_ADS_CUSTOMER_ID!

function log(label: string, data: unknown) {
  console.log(`\n${'='.repeat(60)}`)
  console.log(`  ${label}`)
  console.log('='.repeat(60))
  if (typeof data === 'string') {
    console.log(data)
  } else {
    console.log(JSON.stringify(data, null, 2))
  }
}

async function getAccessToken(): Promise<string> {
  log('STEP 1: Refresh OAuth Access Token', {
    clientId: CLIENT_ID.substring(0, 20) + '...',
    refreshToken: REFRESH_TOKEN.substring(0, 15) + '...',
  })

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  })

  const data = await res.json()

  if (!data.access_token) {
    log('TOKEN REFRESH FAILED', data)
    throw new Error('Failed to get access token')
  }

  log('TOKEN REFRESH OK', {
    status: res.status,
    scope: data.scope,
    expiresIn: data.expires_in,
    tokenType: data.token_type,
  })

  return data.access_token
}

async function testListAccessibleCustomers(accessToken: string) {
  log('STEP 2: listAccessibleCustomers', 'Testing simplest API endpoint...')

  const url = `${ADS_BASE}/${API_VERSION}/customers:listAccessibleCustomers`
  console.log('URL:', url)

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'developer-token': DEV_TOKEN,
    },
  })

  const text = await res.text()
  log(`listAccessibleCustomers RESPONSE (${res.status})`, text)
  return res.status
}

async function testCustomerQuery(accessToken: string) {
  log('STEP 3: Query Customer Info', `Customer ID: ${CUSTOMER_ID}`)

  const url = `${ADS_BASE}/${API_VERSION}/customers/${CUSTOMER_ID}/googleAds:searchStream`
  console.log('URL:', url)

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'developer-token': DEV_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: 'SELECT customer.id, customer.descriptive_name, customer.manager, customer.test_account FROM customer LIMIT 1',
    }),
  })

  const text = await res.text()
  log(`Customer Query RESPONSE (${res.status})`, text)

  // Also try with login-customer-id header
  log('STEP 3b: Same query WITH login-customer-id header', `login-customer-id: ${CUSTOMER_ID}`)

  const res2 = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'developer-token': DEV_TOKEN,
      'login-customer-id': CUSTOMER_ID,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: 'SELECT customer.id, customer.descriptive_name, customer.manager, customer.test_account FROM customer LIMIT 1',
    }),
  })

  const text2 = await res2.text()
  log(`Customer Query with login-customer-id RESPONSE (${res2.status})`, text2)
}

async function testGenerateKeywordIdeas(accessToken: string) {
  log('STEP 4: generateKeywordIdeas', 'Testing Keyword Planner API...')

  const url = `${ADS_BASE}/${API_VERSION}/customers/${CUSTOMER_ID}:generateKeywordIdeas`
  console.log('URL:', url)

  const body = {
    keywordSeed: { keywords: ['test keyword'] },
    language: 'languageConstants/1000', // English
    geoTargetConstants: ['geoTargetConstants/2376'], // Israel
    keywordPlanNetwork: 'GOOGLE_SEARCH',
  }
  console.log('Request body:', JSON.stringify(body, null, 2))

  // Without login-customer-id
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'developer-token': DEV_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  const text = await res.text()
  log(`generateKeywordIdeas RESPONSE (${res.status})`, text.substring(0, 2000))

  // With login-customer-id
  log('STEP 4b: generateKeywordIdeas WITH login-customer-id', '')

  const res2 = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'developer-token': DEV_TOKEN,
      'login-customer-id': CUSTOMER_ID,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  const text2 = await res2.text()
  log(`generateKeywordIdeas with login-customer-id RESPONSE (${res2.status})`, text2.substring(0, 2000))
}

async function testGenerateKeywordHistoricalMetrics(accessToken: string) {
  log('STEP 5: generateKeywordHistoricalMetrics', 'Alternative endpoint for volumes...')

  const url = `${ADS_BASE}/${API_VERSION}/customers/${CUSTOMER_ID}:generateKeywordHistoricalMetrics`
  console.log('URL:', url)

  const body = {
    keywords: ['iphone', 'samsung', 'laptop'],
    language: 'languageConstants/1000',
    geoTargetConstants: ['geoTargetConstants/2376'],
    keywordPlanNetwork: 'GOOGLE_SEARCH',
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'developer-token': DEV_TOKEN,
      'login-customer-id': CUSTOMER_ID,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  const text = await res.text()
  log(`generateKeywordHistoricalMetrics RESPONSE (${res.status})`, text.substring(0, 2000))
}

async function main() {
  log('GOOGLE ADS API DEBUG', {
    apiVersion: API_VERSION,
    developerToken: DEV_TOKEN.substring(0, 8) + '...',
    customerId: CUSTOMER_ID,
    customerIdLength: CUSTOMER_ID.length,
    hasDashes: CUSTOMER_ID.includes('-'),
  })

  const accessToken = await getAccessToken()

  await testListAccessibleCustomers(accessToken)
  await testCustomerQuery(accessToken)
  await testGenerateKeywordIdeas(accessToken)
  await testGenerateKeywordHistoricalMetrics(accessToken)

  log('DEBUG COMPLETE', 'Review the responses above to identify the issue.')
}

main().catch((err) => {
  console.error('Script failed:', err)
  process.exit(1)
})
