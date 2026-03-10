import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
import { runScrapePipeline } from '../src/lib/scraper/pipeline'

const language = process.argv[2] || 'he'

console.log(`Starting scrape for language: ${language}`)

runScrapePipeline(language)
  .then((result) => {
    console.log('Scrape complete:', result)
    process.exit(0)
  })
  .catch((error) => {
    console.error('Scrape failed:', error)
    process.exit(1)
  })
