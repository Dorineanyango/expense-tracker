'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard-layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Plus, Trash2, Edit2, AlertTriangle, CheckCircle } from 'lucide-react'

interface Budget {
  id: string
  category: string
  amount: number
  period: string
  spent?: number
  remaining?: number
  percentage?: number
  status?: 'safe' | 'caution' | 'warning' | 'exceeded'
}

export default function BudgetsPage() {
  const router = useRouter()
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [newBudget, setNewBudget] = useState({ category: '', amount: '', period: 'monthly' })
  const [message, setMessage] = useState('')
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; budget: Budget | null }>({ open: false, budget: null })
  const [successDialog, setSuccessDialog] = useState<{ open: boolean; message: string }>({ open: false, message: '' })

  const categories = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Other']

  useEffect(() => {
    fetchBudgets()
  }, [])

  const fetchBudgets = async () => {
    try {
      const response = await fetch('/api/auth/check')
      if (!response.ok) {
        router.push('/')
        return
      }

      const budgetsResponse = await fetch('/api/budgets')
      if (budgetsResponse.ok) {
        const data = await budgetsResponse.json()
        setBudgets(data)
      }
    } catch (error) {
      console.error('Failed to fetch budgets:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')

    try {
      const response = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newBudget.category,
          amount: parseFloat(newBudget.amount),
          period: newBudget.period,
        }),
      })

      if (response.ok) {
        setNewBudget({ category: '', amount: '', period: 'monthly' })
        setShowAddForm(false)
        fetchBudgets()
        setSuccessDialog({ open: true, message: 'Budget created successfully!' })
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to create budget')
      }
    } catch (error) {
      setMessage('Error creating budget')
    }
  }

  const handleUpdateBudget = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingBudget) return

    // Validate amount is a valid number
    if (isNaN(editingBudget.amount) || editingBudget.amount <= 0) {
      setMessage('Please enter a valid amount')
      return
    }

    try {
      const response = await fetch(`/api/budgets/${editingBudget.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: editingBudget.amount,
          period: editingBudget.period,
        }),
      })

      if (response.ok) {
        setEditingBudget(null)
        await fetchBudgets()
        setSuccessDialog({ open: true, message: 'Budget updated successfully!' })
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to update budget')
      }
    } catch (error) {
      setMessage('Error updating budget')
    }
  }

  const confirmDelete = async () => {
    console.log('confirmDelete called', deleteDialog.budget)
    if (!deleteDialog.budget) return

    try {
      console.log('Deleting budget:', deleteDialog.budget.id)
      const response = await fetch(`/api/budgets/${deleteDialog.budget.id}`, { method: 'DELETE' })
      console.log('Delete response:', response.ok, response.status)
      if (response.ok) {
        setDeleteDialog({ open: false, budget: null })
        await fetchBudgets()
        setSuccessDialog({ open: true, message: 'Budget deleted successfully!' })
      } else {
        const data = await response.json()
        console.error('Delete failed:', data)
        setMessage(data.message || 'Failed to delete budget')
        setDeleteDialog({ open: false, budget: null })
      }
    } catch (error) {
      console.error('Delete error:', error)
      setMessage('Error deleting budget')
      setDeleteDialog({ open: false, budget: null })
    }
  }

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'exceeded': return 'bg-red-500'
      case 'warning': return 'bg-orange-500'
      case 'caution': return 'bg-yellow-500'
      default: return 'bg-green-500'
    }
  }

  const getStatusIcon = (status?: string) => {
    if (status === 'exceeded' || status === 'warning') {
      return <AlertTriangle className="w-5 h-5 text-red-400" />
    }
    return <CheckCircle className="w-5 h-5 text-green-400" />
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-slate-400">Loading...</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-white">Budget Management</h1>
          <Button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            {showAddForm ? 'Cancel' : 'Add Budget'}
          </Button>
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
            <h2 className="text-xl font-bold text-white mb-4">Create New Budget</h2>
            <form onSubmit={handleAddBudget} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Category</label>
                <select
                  value={newBudget.category}
                  onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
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
                  value={newBudget.amount}
                  onChange={(e) => setNewBudget({ ...newBudget, amount: e.target.value })}
                  required
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Period</label>
                <select
                  value={newBudget.period}
                  onChange={(e) => setNewBudget({ ...newBudget, period: e.target.value })}
                  className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                Create Budget
              </Button>
            </form>
          </Card>
        )}

        {budgets.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700 p-12 text-center">
            <p className="text-slate-400 mb-4">No budgets created yet</p>
            <p className="text-slate-500 text-sm">Click "Add Budget" to create your first budget</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {budgets.map((budget) => (
              <Card key={budget.id} className="bg-slate-800 border-slate-700 p-6">
                {editingBudget?.id === budget.id ? (
                  <form onSubmit={handleUpdateBudget} className="space-y-4">
                    <h3 className="text-lg font-bold text-white">{budget.category}</h3>
                    <div>
                      <label className="block text-sm text-slate-400 mb-1">Amount ($)</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={editingBudget.amount || ''}
                        onChange={(e) => setEditingBudget({ ...editingBudget, amount: parseFloat(e.target.value) || 0 })}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-400 mb-1">Period</label>
                      <select
                        value={editingBudget.period}
                        onChange={(e) => setEditingBudget({ ...editingBudget, period: e.target.value })}
                        className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                      >
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700">Save</Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => setEditingBudget(null)}>Cancel</Button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-white">{budget.category}</h3>
                        <p className="text-sm text-slate-400 capitalize">{budget.period}</p>
                      </div>
                      {getStatusIcon(budget.status)}
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Spent: ${budget.spent?.toFixed(2)}</span>
                        <span className="text-white font-medium">${budget.amount.toFixed(2)}</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-full transition-all ${getStatusColor(budget.status)}`}
                          style={{ width: `${Math.min(budget.percentage || 0, 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-400 mt-2">
                        {budget.percentage?.toFixed(1)}% used • ${budget.remaining?.toFixed(2)} remaining
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          console.log('Edit clicked for budget:', budget)
                          setEditingBudget({...budget})
                        }}
                        className="flex-1"
                      >
                        <Edit2 className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          console.log('Delete clicked for budget:', budget)
                          setDeleteDialog({ open: true, budget })
                        }}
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
        <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, budget: null })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Budget</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete the budget for <strong>{deleteDialog.budget?.category}</strong>? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  console.log('Cancel button clicked')
                  setDeleteDialog({ open: false, budget: null })
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  console.log('Delete button in modal clicked')
                  confirmDelete()
                }}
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
