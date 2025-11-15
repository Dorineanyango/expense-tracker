'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard-layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Plus, Trash2, Edit2, DollarSign, TrendingUp, Wallet, Search, X } from 'lucide-react'
import LoadingSpinner from '@/components/loading-spinner'

interface Income {
  id: string
  amount: number
  source: string
  description: string
  category: string
  date: string
}

export default function IncomePage() {
  const router = useRouter()
  const [incomes, setIncomes] = useState<Income[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingIncome, setEditingIncome] = useState<Income | null>(null)
  const [newIncome, setNewIncome] = useState({
    amount: '',
    source: '',
    description: '',
    category: 'Salary',
    date: new Date().toISOString().split('T')[0],
  })
  const [message, setMessage] = useState('')
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; income: Income | null }>({ open: false, income: null })
  const [successDialog, setSuccessDialog] = useState<{ open: boolean; message: string }>({ open: false, message: '' })
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    startDate: '',
    endDate: '',
    minAmount: '',
    maxAmount: '',
  })

  const categories = ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other']

  useEffect(() => {
    fetchIncomes()
  }, [filters])

  const fetchIncomes = async () => {
    try {
      const response = await fetch('/api/auth/check')
      if (!response.ok) {
        router.push('/')
        return
      }

      const params = new URLSearchParams()
      if (filters.search) params.append('search', filters.search)
      if (filters.category) params.append('category', filters.category)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.minAmount) params.append('minAmount', filters.minAmount)
      if (filters.maxAmount) params.append('maxAmount', filters.maxAmount)

      const incomesResponse = await fetch(`/api/income?${params}`)
      if (incomesResponse.ok) {
        const data = await incomesResponse.json()
        setIncomes(data)
      }
    } catch (error) {
      console.error('Failed to fetch incomes:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')

    try {
      const response = await fetch('/api/income', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(newIncome.amount),
          source: newIncome.source,
          description: newIncome.description,
          category: newIncome.category,
          date: newIncome.date,
        }),
      })

      if (response.ok) {
        setNewIncome({
          amount: '',
          source: '',
          description: '',
          category: 'Salary',
          date: new Date().toISOString().split('T')[0],
        })
        setShowAddForm(false)
        fetchIncomes()
        setSuccessDialog({ open: true, message: 'Income added successfully!' })
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to add income')
      }
    } catch (error) {
      setMessage('Error adding income')
    }
  }

  const handleUpdateIncome = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingIncome) return

    try {
      const response = await fetch(`/api/income/${editingIncome.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: editingIncome.amount,
          source: editingIncome.source,
          description: editingIncome.description,
          category: editingIncome.category,
          date: editingIncome.date,
        }),
      })

      if (response.ok) {
        setEditingIncome(null)
        fetchIncomes()
        setSuccessDialog({ open: true, message: 'Income updated successfully!' })
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to update income')
      }
    } catch (error) {
      setMessage('Error updating income')
    }
  }

  const confirmDelete = async () => {
    if (!deleteDialog.income) return

    try {
      const response = await fetch(`/api/income/${deleteDialog.income.id}`, { method: 'DELETE' })
      if (response.ok) {
        setDeleteDialog({ open: false, income: null })
        fetchIncomes()
        setSuccessDialog({ open: true, message: 'Income deleted successfully!' })
      } else {
        const data = await response.json()
        setMessage(data.message || 'Failed to delete income')
        setDeleteDialog({ open: false, income: null })
      }
    } catch (error) {
      setMessage('Error deleting income')
      setDeleteDialog({ open: false, income: null })
    }
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      startDate: '',
      endDate: '',
      minAmount: '',
      maxAmount: '',
    })
  }

  const totalIncome = incomes.reduce((sum, income) => sum + income.amount, 0)

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner message="Loading income data..." />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Income Tracking</h1>
            <p className="text-slate-400 mt-1">Track all your income sources and earnings</p>
          </div>
          <Button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            {showAddForm ? 'Cancel' : 'Add Income'}
          </Button>
        </div>

        {message && (
          <div className={`mb-4 p-3 rounded-lg ${
            message.includes('success') ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
          }`}>
            {message}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Income</p>
                <p className="text-3xl font-bold text-green-400 mt-2">${totalIncome.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Entries</p>
                <p className="text-3xl font-bold text-blue-400 mt-2">{incomes.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Average Income</p>
                <p className="text-3xl font-bold text-purple-400 mt-2">
                  ${incomes.length > 0 ? (totalIncome / incomes.length).toFixed(2) : '0.00'}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Wallet className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </Card>
        </div>

        {showAddForm && (
          <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4">Add New Income</h2>
            <form onSubmit={handleAddIncome} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Amount ($)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newIncome.amount}
                    onChange={(e) => setNewIncome({ ...newIncome, amount: e.target.value })}
                    required
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Category</label>
                  <select
                    value={newIncome.category}
                    onChange={(e) => setNewIncome({ ...newIncome, category: e.target.value })}
                    required
                    className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Source</label>
                  <Input
                    type="text"
                    value={newIncome.source}
                    onChange={(e) => setNewIncome({ ...newIncome, source: e.target.value })}
                    placeholder="e.g., ABC Company"
                    required
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Date</label>
                  <Input
                    type="date"
                    value={newIncome.date}
                    onChange={(e) => setNewIncome({ ...newIncome, date: e.target.value })}
                    required
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-200 mb-2">Description</label>
                  <Input
                    type="text"
                    value={newIncome.description}
                    onChange={(e) => setNewIncome({ ...newIncome, description: e.target.value })}
                    placeholder="e.g., Monthly salary payment"
                    required
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
              </div>
              <Button type="submit" className="bg-green-600 hover:bg-green-700">
                Add Income
              </Button>
            </form>
          </Card>
        )}

        {/* Search and Filters */}
        <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search by description..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="bg-slate-700 border-slate-600 text-white pl-10"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
            {(filters.category || filters.startDate || filters.endDate || filters.minAmount || filters.maxAmount) && (
              <Button type="button" variant="outline" onClick={clearFilters}>
                <X className="w-4 h-4 mr-2" />
                Clear Filters
              </Button>
            )}
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-700">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                  className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">Start Date</label>
                <Input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">End Date</label>
                <Input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2">Min Amount</label>
                <Input
                  type="number"
                  step="0.01"
                  value={filters.minAmount}
                  onChange={(e) => setFilters({ ...filters, minAmount: e.target.value })}
                  placeholder="$0.00"
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
            </div>
          )}
        </Card>

        {/* Income List */}
        {incomes.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700 p-12 text-center">
            <Wallet className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 mb-2">No income entries yet</p>
            <p className="text-slate-500 text-sm">Click "Add Income" to start tracking your earnings</p>
          </Card>
        ) : (
          <Card className="bg-slate-800 border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-700/50 border-b border-slate-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Source</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Description</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Amount</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {incomes.map((income) => (
                    <tr key={income.id} className="hover:bg-slate-700/30 transition">
                      {editingIncome?.id === income.id ? (
                        <>
                          <td className="px-6 py-4">
                            <Input
                              type="date"
                              value={editingIncome.date.split('T')[0]}
                              onChange={(e) => setEditingIncome({ ...editingIncome, date: e.target.value })}
                              className="bg-slate-700 border-slate-600 text-white"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={editingIncome.category}
                              onChange={(e) => setEditingIncome({ ...editingIncome, category: e.target.value })}
                              className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                            >
                              {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <Input
                              type="text"
                              value={editingIncome.source}
                              onChange={(e) => setEditingIncome({ ...editingIncome, source: e.target.value })}
                              className="bg-slate-700 border-slate-600 text-white"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <Input
                              type="text"
                              value={editingIncome.description}
                              onChange={(e) => setEditingIncome({ ...editingIncome, description: e.target.value })}
                              className="bg-slate-700 border-slate-600 text-white"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <Input
                              type="number"
                              step="0.01"
                              value={editingIncome.amount}
                              onChange={(e) => setEditingIncome({ ...editingIncome, amount: parseFloat(e.target.value) || 0 })}
                              className="bg-slate-700 border-slate-600 text-white"
                            />
                          </td>
                          <td className="px-6 py-4 space-x-2">
                            <Button
                              type="button"
                              size="sm"
                              onClick={handleUpdateIncome}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Save
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingIncome(null)}
                            >
                              Cancel
                            </Button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-4 text-slate-300">
                            {new Date(income.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-sm">
                              {income.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-300">{income.source}</td>
                          <td className="px-6 py-4 text-slate-300">{income.description}</td>
                          <td className="px-6 py-4">
                            <span className="text-green-400 font-semibold">+${income.amount.toFixed(2)}</span>
                          </td>
                          <td className="px-6 py-4 space-x-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingIncome({...income})}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              onClick={() => setDeleteDialog({ open: true, income })}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Delete Confirmation Modal */}
        <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, income: null })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Income</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this income entry: <strong>{deleteDialog.income?.description}</strong> (${deleteDialog.income?.amount.toFixed(2)})? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteDialog({ open: false, income: null })}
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
                className="bg-green-600 hover:bg-green-700"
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
