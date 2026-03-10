import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
import { fetchAndUpdateVolumes } from '../src/lib/google-ads/fetch-volumes'

console.log('Starting volume fetch...')

fetchAndUpdateVolumes()
  .then((result) => {
    console.log('Volume fetch complete:', result)
    process.exit(0)
  })
  .catch((error) => {
    console.error('Volume fetch failed:', error)
    process.exit(1)
  })
