import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { languages, questionTypes, categories, seedKeywords } from '../src/lib/db/schema'

async function seed() {
  const client = postgres(process.env.DATABASE_URL!, { prepare: false })
  const db = drizzle(client)

  console.log('Seeding languages...')
  await db
    .insert(languages)
    .values([
      { code: 'he', name: 'Hebrew', direction: 'rtl' },
    ])
    .onConflictDoNothing()

  console.log('Seeding question types...')
  await db
    .insert(questionTypes)
    .values([
      { id: 'how', displayName: 'How', patterns: ['איך', 'כיצד'] },
      { id: 'what', displayName: 'What', patterns: ['מה', 'מהו', 'מהי'] },
      { id: 'why', displayName: 'Why', patterns: ['למה', 'מדוע'] },
      { id: 'when', displayName: 'When', patterns: ['מתי'] },
      { id: 'where', displayName: 'Where', patterns: ['איפה', 'היכן'] },
      { id: 'who', displayName: 'Who', patterns: ['מי'] },
      { id: 'which', displayName: 'Which', patterns: ['איזה', 'איזו', 'אילו'] },
      { id: 'other', displayName: 'Other', patterns: [] },
    ])
    .onConflictDoNothing()

  console.log('Seeding categories...')
  await db
    .insert(categories)
    .values([
      { name: 'technology', displayName: 'Technology' },
      { name: 'health', displayName: 'Health' },
      { name: 'finance', displayName: 'Finance' },
      { name: 'entertainment', displayName: 'Entertainment' },
      { name: 'food', displayName: 'Food & Cooking' },
      { name: 'travel', displayName: 'Travel' },
      { name: 'education', displayName: 'Education' },
      { name: 'sports', displayName: 'Sports' },
      { name: 'fashion', displayName: 'Fashion' },
      { name: 'real_estate', displayName: 'Real Estate' },
      { name: 'automotive', displayName: 'Automotive' },
      { name: 'general', displayName: 'General' },
    ])
    .onConflictDoNothing()

  console.log('Seeding Hebrew seed keywords...')
  const hebrewSeeds = [
    // Technology
    'בינה מלאכותית', 'אייפון', 'מחשב', 'אפליקציה', 'אינטרנט',
    'סמארטפון', 'לפטופ', 'תוכנה', 'אבטחת מידע', 'ענן',
    // Health
    'דיאטה', 'כושר', 'רופא', 'תרופה', 'בריאות',
    'שינה', 'ויטמינים', 'אלרגיה', 'כאב ראש', 'חיסון',
    // Finance
    'משכנתא', 'ביטוח', 'מניות', 'קריפטו', 'חיסכון',
    'הלוואה', 'כרטיס אשראי', 'בנק', 'מס הכנסה', 'פנסיה',
    // Food
    'מתכון', 'מסעדה', 'בישול', 'אפייה', 'טבעוני',
    // Travel
    'טיסה', 'מלון', 'חופשה', 'טיול', 'ויזה',
    // Education
    'אוניברסיטה', 'לימודים', 'קורס', 'בגרות', 'פסיכומטרי',
    // Real Estate
    'דירה', 'שכירות', 'נדלן', 'בניה', 'שיפוץ',
    // Entertainment
    'סרט', 'סדרה', 'משחק', 'מוזיקה', 'נטפליקס',
    // Sports
    'כדורגל', 'כושר גופני', 'ריצה', 'שחייה', 'חדר כושר',
    // Automotive
    'רכב', 'ביטוח רכב', 'חשמלי', 'טסט', 'רישיון נהיגה',
    // General trending
    'מזג אוויר', 'חדשות', 'עבודה', 'משרות', 'זכויות',
  ]

  await db
    .insert(seedKeywords)
    .values(hebrewSeeds.map((keyword) => ({ keyword, language: 'he' })))
    .onConflictDoNothing()

  console.log(`Seeded ${hebrewSeeds.length} Hebrew seed keywords.`)

  await client.end()
  console.log('Seeding complete!')
}

seed().catch((error) => {
  console.error('Seed failed:', error)
  process.exit(1)
})
