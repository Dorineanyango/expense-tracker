'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard-layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Clock, CheckCircle2, XCircle, RefreshCw, ToggleLeft, ToggleRight, Calendar, Edit2 } from 'lucide-react'
import LoadingSpinner from '@/components/loading-spinner'

interface RecurringExpense {
  id: string
  amount: number
  category: string
  description: string
  frequency: 'weekly' | 'monthly' | 'yearly'
  nextDueDate: string
  isActive: boolean
}

export default function RecurringExpensesPage() {
  const router = useRouter()
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingExpense, setEditingExpense] = useState<RecurringExpense | null>(null)
  const [newExpense, setNewExpense] = useState({ 
    category: '', 
    amount: '', 
    description: '', 
    frequency: 'monthly', 
    startDate: '' 
  })
  const [message, setMessage] = useState('')
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; expense: RecurringExpense | null }>({ open: false, expense: null })
  const [successDialog, setSuccessDialog] = useState<{ open: boolean; message: string }>({ open: false, message: '' })
  const [generating, setGenerating] = useState(false)

  const categories = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Other']

  useEffect(() => {
    fetchRecurringExpenses()
  }, [])

  const fetchRecurringExpenses = async () => {
    try {
      const response = await fetch('/api/auth/check')
      if (!response.ok) {
        router.push('/')
        return
      }

      const expensesResponse = await fetch('/api/recurring-expenses')
      if (expensesResponse.ok) {
        const data = await expensesResponse.json()
        setRecurringExpenses(data)
      }
    } catch (error) {
      console.error('Failed to fetch recurring expenses:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')

    try {
      const response = await fetch('/api/recurring-expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newExpense.category,
          amount: parseFloat(newExpense.amount),
          description: newExpense.description,
          frequency: newExpense.frequency,
          startDate: newExpense.startDate,
        }),
      })

      if (response.ok) {
        setNewExpense({ category: '', amount: '', description: '', frequency: 'monthly', startDate: '' })
        setShowAddForm(false)
        fetchRecurringExpenses()
        setSuccessDialog({ open: true, message: 'Recurring expense created successfully!' })
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to create recurring expense')
      }
    } catch (error) {
      setMessage('Error creating recurring expense')
    }
  }

  const handleUpdateExpense = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingExpense) return

    if (isNaN(editingExpense.amount) || editingExpense.amount <= 0) {
      setMessage('Please enter a valid amount')
      return
    }

    try {
      const response = await fetch(`/api/recurring-expenses/${editingExpense.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: editingExpense.amount,
          category: editingExpense.category,
          description: editingExpense.description,
          frequency: editingExpense.frequency,
          isActive: editingExpense.isActive,
        }),
      })

      if (response.ok) {
        setEditingExpense(null)
        await fetchRecurringExpenses()
        setSuccessDialog({ open: true, message: 'Recurring expense updated successfully!' })
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to update recurring expense')
      }
    } catch (error) {
      setMessage('Error updating recurring expense')
    }
  }

  const confirmDelete = async () => {
    if (!deleteDialog.expense) return

    try {
      const response = await fetch(`/api/recurring-expenses/${deleteDialog.expense.id}`, { method: 'DELETE' })
      if (response.ok) {
        setDeleteDialog({ open: false, expense: null })
        await fetchRecurringExpenses()
        setSuccessDialog({ open: true, message: 'Recurring expense deleted successfully!' })
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to delete recurring expense')
        setDeleteDialog({ open: false, expense: null })
      }
    } catch (error) {
      setMessage('Error deleting recurring expense')
      setDeleteDialog({ open: false, expense: null })
    }
  }

  const toggleActive = async (expense: RecurringExpense) => {
    try {
      const response = await fetch(`/api/recurring-expenses/${expense.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...expense,
          isActive: !expense.isActive,
        }),
      })

      if (response.ok) {
        fetchRecurringExpenses()
        setSuccessDialog({ open: true, message: `Recurring expense ${!expense.isActive ? 'activated' : 'deactivated'} successfully!` })
      }
    } catch (error) {
      setMessage('Error toggling expense status')
    }
  }

  const generateExpenses = async () => {
    setGenerating(true)
    try {
      const response = await fetch('/api/recurring-expenses/generate', { method: 'POST' })
      if (response.ok) {
        const data = await response.json()
        fetchRecurringExpenses()
        setSuccessDialog({ open: true, message: data.message })
      } else {
        setMessage('Failed to generate expenses')
      }
    } catch (error) {
      setMessage('Error generating expenses')
    } finally {
      setGenerating(false)
    }
  }

  const getFrequencyLabel = (frequency: string) => {
    return frequency.charAt(0).toUpperCase() + frequency.slice(1)
  }

  const getDaysUntil = (date: string) => {
    const today = new Date()
    const dueDate = new Date(date)
    const diffTime = dueDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return 'Overdue'
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Tomorrow'
    return `In ${diffDays} days`
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner message="Loading recurring expenses..." />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Recurring Expenses</h1>
            <p className="text-slate-400 mt-1">Manage your automatic recurring bills and subscriptions</p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={generateExpenses}
              disabled={generating}
              variant="outline"
            >
              <Clock className="w-4 h-4 mr-2" />
              {generating ? 'Generating...' : 'Generate Due Expenses'}
            </Button>
            <Button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              {showAddForm ? 'Cancel' : 'Add Recurring Expense'}
            </Button>
          </div>
        </div>

        {message && (
          <div className={`mb-4 p-3 rounded-lg ${
            message.includes('success') ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
          }`}>
            {message}
          </div>
        )}

        {showAddForm && (
          <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4">Create New Recurring Expense</h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Category</label>
                  <select
                    value={newExpense.category}
                    onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                    required
                    className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Amount ($)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                    required
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Description</label>
                  <Input
                    type="text"
                    value={newExpense.description}
                    onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                    placeholder="e.g., Netflix Subscription"
                    required
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Frequency</label>
                  <select
                    value={newExpense.frequency}
                    onChange={(e) => setNewExpense({ ...newExpense, frequency: e.target.value })}
                    className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-200 mb-2">Start Date</label>
                  <Input
                    type="date"
                    value={newExpense.startDate}
                    onChange={(e) => setNewExpense({ ...newExpense, startDate: e.target.value })}
                    required
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
              </div>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Create Recurring Expense
              </Button>
            </form>
          </Card>
        )}

        {recurringExpenses.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700 p-12 text-center">
            <Clock className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 mb-2">No recurring expenses yet</p>
            <p className="text-slate-500 text-sm">Click "Add Recurring Expense" to set up automatic bill tracking</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recurringExpenses.map((expense) => (
              <Card key={expense.id} className={`bg-slate-800 border-slate-700 p-6 ${!expense.isActive && 'opacity-60'}`}>
                {editingExpense?.id === expense.id ? (
                  <form onSubmit={handleUpdateExpense} className="space-y-4">
                    <h3 className="text-lg font-bold text-white mb-4">Edit Recurring Expense</h3>
                    <div>
                      <label className="block text-sm text-slate-400 mb-1">Category</label>
                      <select
                        value={editingExpense.category}
                        onChange={(e) => setEditingExpense({ ...editingExpense, category: e.target.value })}
                        className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-slate-400 mb-1">Amount ($)</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={editingExpense.amount || ''}
                        onChange={(e) => setEditingExpense({ ...editingExpense, amount: parseFloat(e.target.value) || 0 })}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-400 mb-1">Description</label>
                      <Input
                        type="text"
                        value={editingExpense.description}
                        onChange={(e) => setEditingExpense({ ...editingExpense, description: e.target.value })}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-400 mb-1">Frequency</label>
                      <select
                        value={editingExpense.frequency}
                        onChange={(e) => setEditingExpense({ ...editingExpense, frequency: e.target.value as any })}
                        className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                      >
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700">Save</Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => setEditingExpense(null)}>Cancel</Button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-white">{expense.description}</h3>
                        <p className="text-sm text-slate-400">{expense.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleActive(expense)}
                        className="text-slate-400 hover:text-white transition"
                      >
                        {expense.isActive ? (
                          <ToggleRight className="w-8 h-8 text-green-500" />
                        ) : (
                          <ToggleLeft className="w-8 h-8" />
                        )}
                      </button>
                    </div>

                    <div className="mb-4 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-2xl font-bold text-white">${expense.amount.toFixed(2)}</span>
                        <span className="text-sm bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                          {getFrequencyLabel(expense.frequency)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Calendar className="w-4 h-4" />
                        <span>Next: {new Date(expense.nextDueDate).toLocaleDateString()}</span>
                        <span className="text-orange-400">({getDaysUntil(expense.nextDueDate)})</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingExpense({...expense})}
                        className="flex-1"
                      >
                        <Edit2 className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => setDeleteDialog({ open: true, expense })}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, expense: null })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Recurring Expense</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete <strong>{deleteDialog.expense?.description}</strong>? This action cannot be undone.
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
    </DashboardLayout>
  )
}
