interface QuestionTypeRecord {
  id: string
  displayName: string
  patterns: string[]
}

interface CategoryRule {
  categoryId: string
  keywords: string[]
}

export function classifyQuestionType(
  text: string,
  questionTypes: QuestionTypeRecord[]
): string {
  const normalizedText = text.trim()

  for (const qt of questionTypes) {
    const patterns = qt.patterns as string[]
    if (patterns.length === 0) continue

    for (const pattern of patterns) {
      if (normalizedText.startsWith(pattern)) {
        return qt.id
      }
    }
  }

  return 'other'
}

const CATEGORY_KEYWORDS: CategoryRule[] = [
  {
    categoryId: 'technology',
    keywords: [
      'מחשב', 'אפליקציה', 'אינטרנט', 'סמארטפון', 'לפטופ', 'תוכנה',
      'בינה מלאכותית', 'אייפון', 'אנדרואיד', 'ענן', 'אבטחת מידע',
      'סייבר', 'קוד', 'תכנות', 'רובוט', 'AI',
      'computer', 'app', 'software', 'phone', 'laptop', 'internet',
    ],
  },
  {
    categoryId: 'health',
    keywords: [
      'דיאטה', 'כושר', 'רופא', 'תרופה', 'בריאות', 'שינה', 'ויטמינים',
      'אלרגיה', 'כאב', 'חיסון', 'רפואה', 'בית חולים', 'ניתוח',
      'health', 'diet', 'doctor', 'medicine', 'fitness',
    ],
  },
  {
    categoryId: 'finance',
    keywords: [
      'משכנתא', 'ביטוח', 'מניות', 'קריפטו', 'חיסכון', 'הלוואה',
      'כרטיס אשראי', 'בנק', 'מס', 'פנסיה', 'השקעה', 'כסף',
      'mortgage', 'insurance', 'stocks', 'crypto', 'bank',
    ],
  },
  {
    categoryId: 'food',
    keywords: [
      'מתכון', 'מסעדה', 'בישול', 'אפייה', 'טבעוני', 'צמחוני',
      'אוכל', 'עוגה', 'פיצה', 'סלט', 'בשר',
      'recipe', 'restaurant', 'cooking', 'food',
    ],
  },
  {
    categoryId: 'travel',
    keywords: [
      'טיסה', 'מלון', 'חופשה', 'טיול', 'ויזה', 'דרכון', 'שדה תעופה',
      'flight', 'hotel', 'vacation', 'travel', 'visa',
    ],
  },
  {
    categoryId: 'education',
    keywords: [
      'אוניברסיטה', 'לימודים', 'קורס', 'בגרות', 'פסיכומטרי', 'תואר',
      'מכללה', 'בית ספר', 'מורה', 'שיעור',
      'university', 'course', 'study', 'school',
    ],
  },
  {
    categoryId: 'real_estate',
    keywords: [
      'דירה', 'שכירות', 'נדלן', 'בניה', 'שיפוץ', 'קבלן', 'מגורים',
      'apartment', 'rent', 'real estate', 'renovation',
    ],
  },
  {
    categoryId: 'entertainment',
    keywords: [
      'סרט', 'סדרה', 'משחק', 'מוזיקה', 'נטפליקס', 'קונצרט', 'תיאטרון',
      'movie', 'series', 'game', 'music', 'netflix',
    ],
  },
  {
    categoryId: 'sports',
    keywords: [
      'כדורגל', 'כושר גופני', 'ריצה', 'שחייה', 'חדר כושר', 'כדורסל',
      'טניס', 'ספורט', 'אימון',
      'soccer', 'football', 'gym', 'running', 'sport',
    ],
  },
  {
    categoryId: 'automotive',
    keywords: [
      'רכב', 'ביטוח רכב', 'חשמלי', 'טסט', 'רישיון נהיגה', 'מכונית',
      'טסלה', 'יונדאי',
      'car', 'vehicle', 'electric', 'tesla',
    ],
  },
  {
    categoryId: 'fashion',
    keywords: [
      'אופנה', 'בגדים', 'נעליים', 'תכשיטים', 'שמלה',
      'fashion', 'clothes', 'shoes', 'jewelry',
    ],
  },
]

export function classifyCategory(
  text: string,
  categoriesMap: Map<string, string>
): string | undefined {
  const normalizedText = text.toLowerCase()

  for (const rule of CATEGORY_KEYWORDS) {
    const categoryId = categoriesMap.get(rule.categoryId)
    if (!categoryId) continue

    for (const keyword of rule.keywords) {
      if (normalizedText.includes(keyword)) {
        return categoryId
      }
    }
  }

  return categoriesMap.get('general')
}
