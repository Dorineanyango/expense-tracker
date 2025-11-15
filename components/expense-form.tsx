'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Personal', 'Other']

interface ExpenseFormProps {
  onSuccess: (expense: any) => void
  initialExpense?: {
    id: string
    amount: number
    category: string
    description: string
    date: string
  }
  isEditing?: boolean
}

export default function ExpenseForm({ onSuccess, initialExpense, isEditing }: ExpenseFormProps) {
  const [amount, setAmount] = useState(initialExpense?.amount.toString() || '')
  const [category, setCategory] = useState(initialExpense?.category || 'Food')
  const [description, setDescription] = useState(initialExpense?.description || '')
  const [date, setDate] = useState(initialExpense?.date || new Date().toISOString().split('T')[0])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const body = {
        amount: parseFloat(amount),
        category,
        description,
        date,
      }

      const method = isEditing && initialExpense ? 'PUT' : 'POST'
      const endpoint = isEditing && initialExpense 
        ? `/api/expenses/${initialExpense.id}`
        : '/api/expenses'

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        throw new Error('Failed to save expense')
      }

      const expense = await response.json()
      onSuccess(expense)
      
      if (!isEditing) {
        setAmount('')
        setCategory('Food')
        setDescription('')
        setDate(new Date().toISOString().split('T')[0])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-200 mb-2">
            Amount
          </label>
          <Input
            type="number"
            placeholder="0.00"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="bg-slate-700 border-slate-600 text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-2">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-2">
            Date
          </label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="bg-slate-700 border-slate-600 text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-2">
            Description
          </label>
          <Input
            type="text"
            placeholder="What did you spend on?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="bg-slate-700 border-slate-600 text-white"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-md text-red-300 text-sm">
          {error}
        </div>
      )}

      <Button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700"
      >
        {isLoading ? 'Saving...' : isEditing ? 'Update Expense' : 'Add Expense'}
      </Button>
    </form>
  )
}
