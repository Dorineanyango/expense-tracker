'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard-layout'
import ExpenseForm from '@/components/expense-form'
import ExpenseTable from '@/components/expense-table'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Pencil, Trash2, Plus, Search, Filter } from 'lucide-react'
import LoadingSpinner from '@/components/loading-spinner'

interface Expense {
  id: string
  amount: number
  category: string
  description: string
  date: string
}

export default function ExpensesPage() {
  const router = useRouter()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showForm, setShowForm] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  
  // Filter states
  const [showFilters, setShowFilters] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')

  const categories = ['all', 'Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Other']

  useEffect(() => {
    fetchExpenses()
  }, [searchQuery, selectedCategory, startDate, endDate, minAmount, maxAmount])

  const fetchExpenses = async () => {
    try {
      const response = await fetch('/api/auth/check')
      if (!response.ok) {
        router.push('/')
        return
      }

      // Build query string
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (selectedCategory !== 'all') params.append('category', selectedCategory)
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)
      if (minAmount) params.append('minAmount', minAmount)
      if (maxAmount) params.append('maxAmount', maxAmount)

      const expensesResponse = await fetch(`/api/expenses?${params.toString()}`)
      if (expensesResponse.ok) {
        const data = await expensesResponse.json()
        setExpenses(data)
      }
    } catch (error) {
      console.error('Failed to fetch expenses:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('all')
    setStartDate('')
    setEndDate('')
    setMinAmount('')
    setMaxAmount('')
  }

  const handleAddExpense = (expense: Expense) => {
    if (editingExpense) {
      setExpenses(expenses.map((exp) => (exp.id === expense.id ? expense : exp)))
      setEditingExpense(null)
    } else {
      setExpenses([expense, ...expenses])
    }
    setShowForm(false)
  }

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter((exp) => exp.id !== id))
  }

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense)
    setShowForm(true)
  }

  const handleCancelEdit = () => {
    setEditingExpense(null)
    setShowForm(false)
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner message="Loading expenses..." />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-white">Expenses</h1>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
            <Button
              onClick={() => {
                if (showForm && editingExpense) {
                  handleCancelEdit()
                } else {
                  setShowForm(!showForm)
                  setEditingExpense(null)
                }
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {showForm ? 'Cancel' : '+ Add Expense'}
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        {showFilters && (
          <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Search */}
              <div className="lg:col-span-3">
                <label className="block text-sm font-medium text-slate-200 mb-2">Search Description</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <Input
                    type="text"
                    placeholder="Search expenses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-slate-700 border-slate-600 text-white"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-slate-700 border-slate-600 text-white rounded-md px-3 py-2"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
                  ))}
                </select>
              </div>

              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">End Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>

              {/* Amount Range */}
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Min Amount ($)</label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Max Amount ($)</label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>

              {/* Clear Filters */}
              <div className="flex items-end">
                <Button
                  onClick={clearFilters}
                  variant="outline"
                  className="w-full flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Clear Filters
                </Button>
              </div>
            </div>
            <p className="text-sm text-slate-400 mt-4">
              Showing {expenses.length} expense{expenses.length !== 1 ? 's' : ''}
            </p>
          </Card>
        )}

        {showForm && (
          <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              {editingExpense ? 'Edit Expense' : 'Add New Expense'}
            </h2>
            <ExpenseForm
              onSuccess={handleAddExpense}
              initialExpense={editingExpense || undefined}
              isEditing={!!editingExpense}
            />
          </Card>
        )}

        <Card className="bg-slate-800 border-slate-700 overflow-hidden">
          {expenses.length > 0 ? (
            <ExpenseTable
              expenses={expenses}
              onDelete={handleDeleteExpense}
              onEdit={handleEdit}
            />
          ) : (
            <div className="p-8 text-center text-slate-400">
              No expenses yet. Add one to get started!
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  )
}
