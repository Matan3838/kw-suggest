import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

const sections = [
  { href: '/admin/seeds', title: 'Seed Keywords', description: 'Add, remove, and toggle seed keywords for scraping' },
  { href: '/admin/suggestions', title: 'Suggestions', description: 'Browse scraped suggestions and reassign categories' },
  { href: '/admin/categories', title: 'Categories', description: 'Manage topic categories for keyword classification' },
  { href: '/admin/question-types', title: 'Question Types', description: 'Edit question type patterns for classification' },
  { href: '/admin/languages', title: 'Languages', description: 'Configure supported languages and text direction' },
]

export default function AdminPage() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {sections.map((section) => (
        <Link key={section.href} href={section.href}>
          <Card className="transition-colors hover:bg-accent/50">
            <CardHeader>
              <CardTitle className="text-lg">{section.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{section.description}</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
