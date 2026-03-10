import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
import http from 'http'

const CLIENT_ID = process.env.GOOGLE_ADS_CLIENT_ID!
const CLIENT_SECRET = process.env.GOOGLE_ADS_CLIENT_SECRET!
const REDIRECT_URI = 'http://localhost:3000/api/auth/callback'
const SCOPE = 'https://www.googleapis.com/auth/adwords'

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Set GOOGLE_ADS_CLIENT_ID and GOOGLE_ADS_CLIENT_SECRET in .env.local first')
  process.exit(1)
}

const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=${encodeURIComponent(SCOPE)}&access_type=offline&prompt=consent`

console.log('\n1. Open this URL in your browser:\n')
console.log(authUrl)
console.log('\n2. Sign in with the Google account linked to your Google Ads account')
console.log('3. After authorizing, you will be redirected. The server below will capture the code.\n')

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url!, `http://localhost:3000`)

  if (!url.pathname.startsWith('/api/auth/callback')) {
    res.writeHead(404)
    res.end('Not found')
    return
  }

  const code = url.searchParams.get('code')
  if (!code) {
    res.writeHead(400)
    res.end('No code received')
    return
  }

  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: 'authorization_code',
      }),
    })

    const data = await tokenResponse.json()

    if (data.refresh_token) {
      console.log('\n=== SUCCESS ===')
      console.log(`\nGOOGLE_ADS_REFRESH_TOKEN=${data.refresh_token}`)
      console.log('\nAdd this to your .env.local file.\n')

      res.writeHead(200, { 'Content-Type': 'text/html' })
      res.end('<h1>Success!</h1><p>Refresh token printed in your terminal. You can close this tab.</p>')
    } else {
      console.error('\nToken exchange failed:', data)
      res.writeHead(500, { 'Content-Type': 'text/html' })
      res.end(`<h1>Error</h1><pre>${JSON.stringify(data, null, 2)}</pre>`)
    }
  } catch (error) {
    console.error('Error exchanging code:', error)
    res.writeHead(500)
    res.end('Error exchanging code')
  }

  setTimeout(() => {
    server.close()
    process.exit(0)
  }, 1000)
})

server.listen(3000, () => {
  console.log('Waiting for OAuth callback on http://localhost:3000 ...\n')
})
