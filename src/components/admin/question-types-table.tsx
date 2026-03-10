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
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { createQuestionType, updateQuestionType } from '@/app/admin/actions'

interface QuestionType {
  id: string
  displayName: string
  patterns: string[]
  usageCount: number
}

interface QuestionTypesTableProps {
  questionTypes: QuestionType[]
  currentPage: number
  totalPages: number
}

function EditQuestionTypeDialog({ questionType }: { questionType: QuestionType }) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [patterns, setPatterns] = useState<string[]>(questionType.patterns)

  function addPattern() {
    setPatterns([...patterns, ''])
  }

  function removePattern(index: number) {
    setPatterns(patterns.filter((_, i) => i !== index))
  }

  function updatePattern(index: number, value: string) {
    const updated = [...patterns]
    updated[index] = value
    setPatterns(updated)
  }

  function handleSubmit(formData: FormData) {
    const filteredPatterns = patterns.filter((p) => p.trim().length > 0)
    formData.set('patterns', JSON.stringify(filteredPatterns))

    startTransition(async () => {
      const result = await updateQuestionType(questionType.id, formData)
      if (result.success) {
        toast.success('Question type updated')
        setOpen(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => {
      setOpen(v)
      if (v) setPatterns(questionType.patterns)
    }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">Edit</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Question Type: {questionType.id}</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              name="displayName"
              defaultValue={questionType.displayName}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Patterns</Label>
            <div className="space-y-2">
              {patterns.map((pattern, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={pattern}
                    onChange={(e) => updatePattern(index, e.target.value)}
                    placeholder="Pattern text"
                    dir="auto"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removePattern(index)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addPattern}>
              Add Pattern
            </Button>
          </div>
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AddQuestionTypeDialog() {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [patterns, setPatterns] = useState<string[]>([''])

  function handleSubmit(formData: FormData) {
    const filteredPatterns = patterns.filter((p) => p.trim().length > 0)
    formData.set('patterns', JSON.stringify(filteredPatterns))

    startTransition(async () => {
      const result = await createQuestionType(formData)
      if (result.success) {
        toast.success('Question type created')
        setOpen(false)
        setPatterns([''])
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Question Type</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Question Type</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="id">ID</Label>
            <Input id="id" name="id" placeholder="e.g. how" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input id="displayName" name="displayName" placeholder="e.g. How" required />
          </div>
          <div className="space-y-2">
            <Label>Patterns</Label>
            {patterns.map((pattern, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={pattern}
                  onChange={(e) => {
                    const updated = [...patterns]
                    updated[index] = e.target.value
                    setPatterns(updated)
                  }}
                  placeholder="Pattern text"
                  dir="auto"
                />
                {patterns.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPatterns(patterns.filter((_, i) => i !== index))}
                  >
                    Remove
                  </Button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPatterns([...patterns, ''])}
            >
              Add Pattern
            </Button>
          </div>
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'Creating...' : 'Create'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function QuestionTypesTable({ questionTypes, currentPage, totalPages }: QuestionTypesTableProps) {
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <AddQuestionTypeDialog />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Display Name</TableHead>
            <TableHead>Patterns</TableHead>
            <TableHead>Usage</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {questionTypes.map((qt) => (
            <TableRow key={qt.id}>
              <TableCell className="font-mono text-sm">{qt.id}</TableCell>
              <TableCell>{qt.displayName}</TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {qt.patterns.map((p, i) => (
                    <Badge key={i} variant="outline" dir="auto">
                      {p}
                    </Badge>
                  ))}
                  {qt.patterns.length === 0 && (
                    <span className="text-sm text-muted-foreground">No patterns</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{qt.usageCount} keywords</Badge>
              </TableCell>
              <TableCell className="text-right">
                <EditQuestionTypeDialog questionType={qt} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        buildUrl={(page) => `/admin/question-types${page > 1 ? `?page=${page}` : ''}`}
      />
    </div>
  )
}
