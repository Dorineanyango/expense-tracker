'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Utensils, Car, FileText, ShoppingBag, User, Package } from 'lucide-react'

interface Expense {
  id: string
  amount: number
  category: string
  description: string
  date: string
}

interface ExpenseTableProps {
  expenses: Expense[]
  onDelete: (id: string) => void
  onEdit?: (expense: Expense) => void
}

const getCategoryIcon = (category: string) => {
  const icons: Record<string, any> = {
    Food: Utensils,
    Transport: Car,
    Bills: FileText,
    Shopping: ShoppingBag,
    Personal: User,
    Other: Package,
  }
  const Icon = icons[category] || Package
  return <Icon className="w-4 h-4" />
}

export default function ExpenseTable({ expenses, onDelete, onEdit }: ExpenseTableProps) {
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date')
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; expense: Expense | null }>({ open: false, expense: null })
  const [successDialog, setSuccessDialog] = useState<{ open: boolean; message: string }>({ open: false, message: '' })

  const sortedExpenses = [...expenses].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.date).getTime() - new Date(a.date).getTime()
    } else {
      return b.amount - a.amount
    }
  })

  const confirmDelete = async () => {
    if (!deleteDialog.expense) return

    try {
      await fetch(`/api/expenses/${deleteDialog.expense.id}`, { method: 'DELETE' })
      onDelete(deleteDialog.expense.id)
      setDeleteDialog({ open: false, expense: null })
      setSuccessDialog({ open: true, message: 'Expense deleted successfully!' })
    } catch (error) {
      console.error('Failed to delete expense:', error)
      setDeleteDialog({ open: false, expense: null })
    }
  }

  return (
    <div>
      <div className="p-6 border-b border-slate-700 flex gap-2">
        <button
          onClick={() => setSortBy('date')}
          className={`px-4 py-2 rounded text-sm font-medium ${
            sortBy === 'date'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-700 text-slate-300'
          }`}
        >
          Sort by Date
        </button>
        <button
          onClick={() => setSortBy('amount')}
          className={`px-4 py-2 rounded text-sm font-medium ${
            sortBy === 'amount'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-700 text-slate-300'
          }`}
        >
          Sort by Amount
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-700/50 border-b border-slate-700">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Date</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Category</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Description</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Amount</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {sortedExpenses.map((expense) => (
              <tr key={expense.id} className="hover:bg-slate-700/30 transition">
                <td className="px-6 py-4 text-slate-300">
                  {new Date(expense.date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-2 text-white">
                    {getCategoryIcon(expense.category)}
                    {expense.category}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-300">{expense.description}</td>
                <td className="px-6 py-4">
                  <span className="text-white font-semibold">${expense.amount.toFixed(2)}</span>
                </td>
                <td className="px-6 py-4 space-x-2">
                  {onEdit && (
                    <Button
                      onClick={() => onEdit(expense)}
                      size="sm"
                      variant="outline"
                      className="text-slate-300"
                    >
                      Edit
                    </Button>
                  )}
                  <Button
                    onClick={() => setDeleteDialog({ open: true, expense })}
                    size="sm"
                    variant="destructive"
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, expense: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Expense</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this expense: <strong>{deleteDialog.expense?.description}</strong> (${deleteDialog.expense?.amount.toFixed(2)})? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteDialog({ open: false, expense: null })}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Modal */}
      <Dialog open={successDialog.open} onOpenChange={(open) => setSuccessDialog({ open, message: '' })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Success</DialogTitle>
            <DialogDescription>
              {successDialog.message}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              onClick={() => setSuccessDialog({ open: false, message: '' })}
              className="bg-blue-600 hover:bg-blue-700"
            >
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
