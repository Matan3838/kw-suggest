import { NextResponse } from 'next/server'
import { getTrendingKeywords } from '@/lib/db/queries'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)

  const language = searchParams.get('language') ?? undefined
  const questionType = searchParams.get('questionType') ?? undefined
  const categoryId = searchParams.get('category') ?? undefined
  const limit = parseInt(searchParams.get('limit') ?? '50', 10)
  const daysBack = parseInt(searchParams.get('daysBack') ?? '7', 10)

  try {
    const keywords = await getTrendingKeywords({
      language,
      questionType,
      categoryId,
      limit: Math.min(limit, 200),
      daysBack: Math.min(daysBack, 90),
    })

    return NextResponse.json({ success: true, data: keywords })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
