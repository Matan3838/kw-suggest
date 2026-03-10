'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { createLanguage, updateLanguage, toggleLanguageActive } from '@/app/admin/actions'

interface Language {
  code: string
  name: string
  direction: string
  isActive: boolean
}

interface LanguagesTableProps {
  languages: Language[]
  currentPage: number
  totalPages: number
}

function AddLanguageDialog() {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await createLanguage(formData)
      if (result.success) {
        toast.success('Language added')
        setOpen(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Language</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Language</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Code</Label>
            <Input id="code" name="code" placeholder="e.g. en" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" placeholder="e.g. English" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="direction">Direction</Label>
            <Select name="direction" defaultValue="ltr">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ltr">Left to Right (LTR)</SelectItem>
                <SelectItem value="rtl">Right to Left (RTL)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'Adding...' : 'Add Language'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function EditLanguageDialog({ language }: { language: Language }) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await updateLanguage(language.code, formData)
      if (result.success) {
        toast.success('Language updated')
        setOpen(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">Edit</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Language: {language.code}</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Code</Label>
            <Input value={language.code} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={language.name} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="direction">Direction</Label>
            <Select name="direction" defaultValue={language.direction}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ltr">Left to Right (LTR)</SelectItem>
                <SelectItem value="rtl">Right to Left (RTL)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function LanguagesTable({ languages, currentPage, totalPages }: LanguagesTableProps) {
  const [isPending, startTransition] = useTransition()

  function handleToggle(code: string) {
    startTransition(async () => {
      const result = await toggleLanguageActive(code)
      if (!result.success) {
        toast.error(result.error)
      }
    })
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <AddLanguageDialog />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Direction</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {languages.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No languages found
              </TableCell>
            </TableRow>
          )}
          {languages.map((lang) => (
            <TableRow key={lang.code}>
              <TableCell className="font-mono text-sm">{lang.code}</TableCell>
              <TableCell>{lang.name}</TableCell>
              <TableCell>
                <Badge variant="outline">
                  {lang.direction.toUpperCase()}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={lang.isActive ? 'default' : 'secondary'}>
                  {lang.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggle(lang.code)}
                    disabled={isPending}
                  >
                    {lang.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <EditLanguageDialog language={lang} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        buildUrl={(page) => `/admin/languages${page > 1 ? `?page=${page}` : ''}`}
      />
    </div>
  )
}
