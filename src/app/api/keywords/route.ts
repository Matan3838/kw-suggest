import { NextResponse } from 'next/server'
import { db } from '@/lib/db/client'
import { suggestions } from '@/lib/db/schema'
import { ilike } from 'drizzle-orm'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q')

  if (!query || query.length < 2) {
    return NextResponse.json({ success: true, data: [] })
  }

  try {
    const results = await db
      .select({
        id: suggestions.id,
        keywordText: suggestions.keywordText,
        language: suggestions.language,
        questionType: suggestions.questionType,
      })
      .from(suggestions)
      .where(ilike(suggestions.keywordText, `%${query}%`))
      .limit(20)

    return NextResponse.json({ success: true, data: results })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
