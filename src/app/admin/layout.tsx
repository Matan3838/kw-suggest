import Link from 'next/link'

const adminLinks = [
  { href: '/admin/seeds', label: 'Seed Keywords' },
  { href: '/admin/suggestions', label: 'Suggestions' },
  { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/question-types', label: 'Question Types' },
  { href: '/admin/languages', label: 'Languages' },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Admin</h1>
        <p className="mt-1 text-muted-foreground">
          Manage seed keywords, categories, question types, and languages
        </p>
      </div>
      <div className="flex gap-8">
        <nav className="w-48 shrink-0">
          <ul className="space-y-1">
            {adminLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  )
}
