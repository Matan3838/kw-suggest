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
import { ConfirmDialog } from '@/components/admin/confirm-dialog'
import { PaginationControls } from '@/components/ui/pagination-controls'
import { createCategory, updateCategory, deleteCategory } from '@/app/admin/actions'

interface Category {
  id: string
  name: string
  displayName: string
  usageCount: number
}

interface CategoriesTableProps {
  categories: Category[]
  currentPage: number
  totalPages: number
}

function AddCategoryDialog() {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await createCategory(formData)
      if (result.success) {
        toast.success('Category created')
        setOpen(false)
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Category</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Category</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Slug</Label>
            <Input id="name" name="name" placeholder="e.g. technology" required />
            <p className="text-xs text-muted-foreground">Lowercase, underscores allowed</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input id="displayName" name="displayName" placeholder="e.g. Technology" required />
          </div>
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'Creating...' : 'Create Category'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function EditCategoryDialog({ category }: { category: Category }) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await updateCategory(category.id, formData)
      if (result.success) {
        toast.success('Category updated')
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
          <DialogTitle>Edit Category</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Slug</Label>
            <Input value={category.name} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              name="displayName"
              defaultValue={category.displayName}
              required
            />
          </div>
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function CategoriesTable({ categories, currentPage, totalPages }: CategoriesTableProps) {
  const [isPending, startTransition] = useTransition()

  function handleDelete(id: string) {
    return async () => {
      const result = await deleteCategory(id)
      if (result.success) {
        toast.success('Category deleted')
      } else {
        toast.error(result.error)
      }
    }
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <AddCategoryDialog />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Slug</TableHead>
            <TableHead>Display Name</TableHead>
            <TableHead>Usage</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No categories found
              </TableCell>
            </TableRow>
          )}
          {categories.map((cat) => (
            <TableRow key={cat.id}>
              <TableCell className="font-mono text-sm">{cat.name}</TableCell>
              <TableCell>{cat.displayName}</TableCell>
              <TableCell>
                <Badge variant="secondary">{cat.usageCount} keywords</Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <EditCategoryDialog category={cat} />
                  <ConfirmDialog
                    title="Delete category"
                    description={
                      cat.usageCount > 0
                        ? `This category is used by ${cat.usageCount} keywords. Deleting may fail. Are you sure?`
                        : `Are you sure you want to delete "${cat.displayName}"?`
                    }
                    onConfirm={handleDelete(cat.id)}
                    trigger={
                      <Button variant="destructive" size="sm" disabled={isPending}>
                        Delete
                      </Button>
                    }
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        buildUrl={(page) => `/admin/categories${page > 1 ? `?page=${page}` : ''}`}
      />
    </div>
  )
}
