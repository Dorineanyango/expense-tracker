'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard-layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Plus, Trash2, Edit2, Target, TrendingUp, Calendar, DollarSign, CheckCircle2, Flag, Wallet, ArrowRight } from 'lucide-react'
import LoadingSpinner from '@/components/loading-spinner'

interface SavingsGoal {
  id: string
  _id: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline: string
  category: string
  priority: string
  isCompleted: boolean
  notes: string
  progress: number
  createdAt: string
}

interface SavingsOverview {
  netSavings: number
  totalAllocated: number
  unallocatedSavings: number
  totalTargets: number
  allocationPercentage: number
  activeGoalsCount: number
  hasUnallocated: boolean
  canAllocate: boolean
}

export default function SavingsGoalsPage() {
  const router = useRouter()
  const [goals, setGoals] = useState<SavingsGoal[]>([])
  const [overview, setOverview] = useState<SavingsOverview | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showContributeModal, setShowContributeModal] = useState(false)
  const [showAllocateModal, setShowAllocateModal] = useState(false)
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | null>(null)
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active')
  const [allocateAmount, setAllocateAmount] = useState('')
  const [selectedGoalsForAllocation, setSelectedGoalsForAllocation] = useState<string[]>([])

  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '',
    deadline: '',
    category: 'Other',
    priority: 'medium',
    notes: '',
  })

  const [contributionAmount, setContributionAmount] = useState('')

  const categories = ['Emergency Fund', 'Vacation', 'Education', 'Home', 'Car', 'Investment', 'Other']
  const priorities = ['low', 'medium', 'high']

  useEffect(() => {
    fetchGoals()
    fetchOverview()
  }, [filter])

  const fetchOverview = async () => {
    try {
      const response = await fetch('/api/savings-goals/overview')
      if (response.ok) {
        const data = await response.json()
        setOverview(data)
      }
    } catch (error) {
      console.error('Error fetching overview:', error)
    }
  }

  const fetchGoals = async () => {
    try {
      const response = await fetch('/api/auth/check')
      if (!response.ok) {
        router.push('/')
        return
      }

      const statusParam = filter === 'all' ? '' : `?status=${filter}`
      const goalsResponse = await fetch(`/api/savings-goals${statusParam}`)
      if (goalsResponse.ok) {
        const data = await goalsResponse.json()
        setGoals(data)
      }
    } catch (error) {
      console.error('Error fetching goals:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddGoal = async () => {
    try {
      const response = await fetch('/api/savings-goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          targetAmount: parseFloat(formData.targetAmount),
          currentAmount: parseFloat(formData.currentAmount || '0'),
        }),
      })

      if (response.ok) {
        setShowAddModal(false)
        setFormData({
          name: '',
          targetAmount: '',
          currentAmount: '',
          deadline: '',
          category: 'Other',
          priority: 'medium',
          notes: '',
        })
        fetchGoals()
      }
    } catch (error) {
      console.error('Error adding goal:', error)
    }
  }

  const handleEditGoal = async () => {
    if (!selectedGoal) return

    try {
      const response = await fetch(`/api/savings-goals/${selectedGoal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          targetAmount: parseFloat(formData.targetAmount),
          currentAmount: parseFloat(formData.currentAmount),
        }),
      })

      if (response.ok) {
        setShowEditModal(false)
        setSelectedGoal(null)
        fetchGoals()
      }
    } catch (error) {
      console.error('Error updating goal:', error)
    }
  }

  const handleAllocateSavings = async () => {
    if (!allocateAmount || selectedGoalsForAllocation.length === 0) return

    try {
      const response = await fetch('/api/savings-goals/allocate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(allocateAmount),
          goalIds: selectedGoalsForAllocation,
        }),
      })

      if (response.ok) {
        setShowAllocateModal(false)
        setAllocateAmount('')
        setSelectedGoalsForAllocation([])
        fetchGoals()
        fetchOverview()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to allocate savings')
      }
    } catch (error) {
      console.error('Error allocating savings:', error)
    }
  }

  const handleContribute = async () => {
    if (!selectedGoal || !contributionAmount) return

    try {
      const newAmount = selectedGoal.currentAmount + parseFloat(contributionAmount)
      const response = await fetch(`/api/savings-goals/${selectedGoal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentAmount: newAmount,
        }),
      })

      if (response.ok) {
        setShowContributeModal(false)
        setSelectedGoal(null)
        setContributionAmount('')
        fetchGoals()
        fetchOverview()
      }
    } catch (error) {
      console.error('Error contributing to goal:', error)
    }
  }

  const handleDeleteGoal = async () => {
    if (!selectedGoal) return

    try {
      const response = await fetch(`/api/savings-goals/${selectedGoal.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setShowDeleteModal(false)
        setSelectedGoal(null)
        fetchGoals()
      }
    } catch (error) {
      console.error('Error deleting goal:', error)
    }
  }

  const openEditModal = (goal: SavingsGoal) => {
    setSelectedGoal(goal)
    setFormData({
      name: goal.name,
      targetAmount: goal.targetAmount.toString(),
      currentAmount: goal.currentAmount.toString(),
      deadline: goal.deadline.split('T')[0],
      category: goal.category,
      priority: goal.priority,
      notes: goal.notes,
    })
    setShowEditModal(true)
  }

  const openContributeModal = (goal: SavingsGoal) => {
    setSelectedGoal(goal)
    setContributionAmount('')
    setShowContributeModal(true)
  }

  const getDaysRemaining = (deadline: string) => {
    const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    if (days < 0) return 'Overdue'
    if (days === 0) return 'Today'
    if (days === 1) return '1 day left'
    return `${days} days left`
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-500/20'
      case 'medium': return 'text-yellow-400 bg-yellow-500/20'
      case 'low': return 'text-green-400 bg-green-500/20'
      default: return 'text-slate-400 bg-slate-500/20'
    }
  }

  const totalStats = {
    totalGoals: goals.length,
    completedGoals: goals.filter(g => g.isCompleted).length,
    totalTarget: goals.reduce((sum, g) => sum + g.targetAmount, 0),
    totalSaved: goals.reduce((sum, g) => sum + g.currentAmount, 0),
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner message="Loading savings goals..." />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Savings Goals</h1>
            <p className="text-slate-400 mt-1">Track your financial goals and progress</p>
          </div>
          <div className="flex gap-2">
            {overview?.canAllocate && (
              <Button
                type="button"
                onClick={() => setShowAllocateModal(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                <Wallet className="w-4 h-4 mr-2" />
                Allocate Savings
              </Button>
            )}
            <Button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Goal
            </Button>
          </div>
        </div>

        {/* Net Savings Overview */}
        {overview && (
          <Card className={`border-2 p-6 mb-6 ${overview.hasUnallocated ? 'bg-green-500/10 border-green-500/30' : 'bg-slate-800 border-slate-700'}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Your Net Savings (Income - Expenses)</h3>
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-slate-400 text-sm">This Month's Net Savings</p>
                    <p className={`text-2xl font-bold ${overview.netSavings >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      ${Math.abs(overview.netSavings).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Allocated to Goals</p>
                    <p className="text-2xl font-bold text-blue-400">${overview.totalAllocated.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Unallocated</p>
                    <p className={`text-2xl font-bold ${overview.unallocatedSavings > 0 ? 'text-orange-400' : 'text-white'}`}>
                      ${overview.unallocatedSavings.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
              {overview.hasUnallocated && (
                <div className="flex flex-col items-center gap-2">
                  <ArrowRight className="w-8 h-8 text-green-400 animate-pulse" />
                  <p className="text-green-400 text-sm font-semibold">Allocate now!</p>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Goals</p>
                <p className="text-3xl font-bold text-white mt-2">{totalStats.totalGoals}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Completed</p>
                <p className="text-3xl font-bold text-white mt-2">{totalStats.completedGoals}</p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Target</p>
                <p className="text-3xl font-bold text-white mt-2">${totalStats.totalTarget.toFixed(0)}</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Total Saved</p>
                <p className="text-3xl font-bold text-white mt-2">${totalStats.totalSaved.toFixed(0)}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {totalStats.totalTarget > 0 ? ((totalStats.totalSaved / totalStats.totalTarget) * 100).toFixed(1) : 0}% of target
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            type="button"
            variant={filter === 'active' ? 'default' : 'outline'}
            onClick={() => setFilter('active')}
          >
            Active Goals
          </Button>
          <Button
            type="button"
            variant={filter === 'completed' ? 'default' : 'outline'}
            onClick={() => setFilter('completed')}
          >
            Completed
          </Button>
          <Button
            type="button"
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
          >
            All Goals
          </Button>
        </div>

        {/* Goals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => (
            <Card key={goal.id} className="bg-slate-800 border-slate-700 p-6 hover:border-slate-600 transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white mb-1">{goal.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(goal.priority)}`}>
                      {goal.priority}
                    </span>
                    <span className="text-xs text-slate-400">{goal.category}</span>
                  </div>
                </div>
                {goal.isCompleted && (
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                )}
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Progress</span>
                  <span className="text-white font-semibold">{goal.progress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      goal.isCompleted ? 'bg-green-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${Math.min(goal.progress, 100)}%` }}
                  />
                </div>
              </div>

              {/* Amount Info */}
              <div className="flex justify-between items-center mb-4">
                <div>
                  <p className="text-xs text-slate-400">Saved</p>
                  <p className="text-xl font-bold text-white">${goal.currentAmount.toFixed(0)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Target</p>
                  <p className="text-xl font-bold text-white">${goal.targetAmount.toFixed(0)}</p>
                </div>
              </div>

              {/* Deadline */}
              <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
                <Calendar className="w-4 h-4" />
                <span>{new Date(goal.deadline).toLocaleDateString()}</span>
                <span className={`ml-auto ${getDaysRemaining(goal.deadline) === 'Overdue' ? 'text-red-400' : 'text-blue-400'}`}>
                  {getDaysRemaining(goal.deadline)}
                </span>
              </div>

              {goal.notes && (
                <p className="text-sm text-slate-400 mb-4 italic">"{goal.notes}"</p>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                {!goal.isCompleted && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => openContributeModal(goal)}
                    className="flex-1"
                  >
                    <DollarSign className="w-4 h-4 mr-1" />
                    Add Funds
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openEditModal(goal)}
                  className="flex-1"
                >
                  <Edit2 className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedGoal(goal)
                    setShowDeleteModal(true)
                  }}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {goals.length === 0 && (
          <Card className="bg-slate-800 border-slate-700 p-12 text-center">
            <Target className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Savings Goals Yet</h3>
            <p className="text-slate-400 mb-4">Start by creating your first savings goal</p>
            <Button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Goal
            </Button>
          </Card>
        )}

        {/* Add Goal Modal */}
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogContent className="bg-slate-800 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-white">Add Savings Goal</DialogTitle>
              <DialogDescription className="text-slate-400">
                Create a new savings goal to track your progress
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Goal Name</label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Emergency Fund"
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Target Amount</label>
                  <Input
                    type="number"
                    value={formData.targetAmount}
                    onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                    placeholder="10000"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Current Amount</label>
                  <Input
                    type="number"
                    value={formData.currentAmount}
                    onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                    placeholder="0"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Deadline</label>
                <Input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white"
                  >
                    {priorities.map(pri => (
                      <option key={pri} value={pri}>{pri.charAt(0).toUpperCase() + pri.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Notes (Optional)</label>
                <Input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Why is this goal important?"
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="button" onClick={handleAddGoal} className="bg-blue-600 hover:bg-blue-700">
                Add Goal
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Goal Modal */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="bg-slate-800 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-white">Edit Savings Goal</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Goal Name</label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Target Amount</label>
                  <Input
                    type="number"
                    value={formData.targetAmount}
                    onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Current Amount</label>
                  <Input
                    type="number"
                    value={formData.currentAmount}
                    onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Deadline</label>
                <Input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full bg-slate-700 border border-slate-600 rounded-md px-3 py-2 text-white"
                  >
                    {priorities.map(pri => (
                      <option key={pri} value={pri}>{pri.charAt(0).toUpperCase() + pri.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Notes</label>
                <Input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </Button>
              <Button type="button" onClick={handleEditGoal} className="bg-blue-600 hover:bg-blue-700">
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Contribute Modal */}
        <Dialog open={showContributeModal} onOpenChange={setShowContributeModal}>
          <DialogContent className="bg-slate-800 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-white">Add Funds to Goal</DialogTitle>
              <DialogDescription className="text-slate-400">
                {selectedGoal?.name}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Amount to Add</label>
                <Input
                  type="number"
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(e.target.value)}
                  placeholder="100"
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div className="bg-slate-700/50 p-4 rounded-lg">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Current:</span>
                  <span className="text-white">${selectedGoal?.currentAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Adding:</span>
                  <span className="text-white">${parseFloat(contributionAmount || '0').toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-600 pt-2 mt-2">
                  <div className="flex justify-between font-bold">
                    <span className="text-white">New Total:</span>
                    <span className="text-blue-400">
                      ${((selectedGoal?.currentAmount || 0) + parseFloat(contributionAmount || '0')).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowContributeModal(false)}>
                Cancel
              </Button>
              <Button type="button" onClick={handleContribute} className="bg-green-600 hover:bg-green-700">
                Add Funds
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Modal */}
        <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
          <DialogContent className="bg-slate-800 border-slate-700">
            <DialogHeader>
              <DialogTitle className="text-white">Delete Savings Goal</DialogTitle>
              <DialogDescription className="text-slate-400">
                Are you sure you want to delete "{selectedGoal?.name}"? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </Button>
              <Button type="button" onClick={handleDeleteGoal} className="bg-red-600 hover:bg-red-700">
                Delete Goal
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Allocate Savings Modal */}
        <Dialog open={showAllocateModal} onOpenChange={setShowAllocateModal}>
          <DialogContent className="bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle className="text-white">Allocate Net Savings to Goals</DialogTitle>
              <DialogDescription className="text-slate-400">
                Distribute your unallocated savings across your active goals. Goals with higher priority will receive proportionally more.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Savings Summary */}
              <div className="bg-slate-700/50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Monthly Net Savings:</span>
                  <span className={`font-semibold ${(overview?.netSavings || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    ${overview?.netSavings.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Already Allocated:</span>
                  <span className="text-blue-400">${overview?.totalAllocated.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-slate-600">
                  <span className="text-slate-300 font-semibold">Available to Allocate:</span>
                  <span className="text-orange-400 font-bold">${overview?.unallocatedSavings.toFixed(2)}</span>
                </div>
              </div>

              {/* Amount Input */}
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Amount to Allocate</label>
                <Input
                  type="number"
                  value={allocateAmount}
                  onChange={(e) => setAllocateAmount(e.target.value)}
                  placeholder={`Max: ${overview?.unallocatedSavings.toFixed(2)}`}
                  max={overview?.unallocatedSavings}
                  className="bg-slate-700 border-slate-600 text-white"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Enter an amount up to ${overview?.unallocatedSavings.toFixed(2)}
                </p>
              </div>

              {/* Goal Selection */}
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Select Goals to Fund</label>
                <div className="bg-slate-700/30 rounded-lg p-3 max-h-64 overflow-y-auto space-y-2">
                  {goals.filter(g => !g.isCompleted).length === 0 ? (
                    <p className="text-slate-400 text-sm text-center py-4">No active goals available</p>
                  ) : (
                    goals.filter(g => !g.isCompleted).map((goal) => (
                      <label
                        key={goal._id}
                        className="flex items-start space-x-3 p-3 rounded-lg bg-slate-700/50 hover:bg-slate-700 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={selectedGoalsForAllocation.includes(goal._id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedGoalsForAllocation([...selectedGoalsForAllocation, goal._id])
                            } else {
                              setSelectedGoalsForAllocation(selectedGoalsForAllocation.filter(id => id !== goal._id))
                            }
                          }}
                          className="mt-1 w-4 h-4 rounded border-slate-600 bg-slate-700 text-green-600 focus:ring-green-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-white font-medium">{goal.name}</span>
                            <span className={`text-xs px-2 py-0.5 rounded ${
                              goal.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                              goal.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-blue-500/20 text-blue-400'
                            }`}>
                              {goal.priority}
                            </span>
                          </div>
                          <div className="text-sm text-slate-400 mt-1">
                            ${goal.currentAmount.toFixed(2)} / ${goal.targetAmount.toFixed(2)}
                          </div>
                          <div className="w-full bg-slate-600 rounded-full h-1.5 mt-2">
                            <div
                              className="bg-green-500 h-1.5 rounded-full"
                              style={{ width: `${Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      </label>
                    ))
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  {selectedGoalsForAllocation.length > 0 ? (
                    <>Selected {selectedGoalsForAllocation.length} goal(s). Allocation will be weighted by priority.</>
                  ) : (
                    <>Select one or more goals to receive the allocation.</>
                  )}
                </p>
              </div>

              {/* Preview */}
              {allocateAmount && parseFloat(allocateAmount) > 0 && selectedGoalsForAllocation.length > 0 && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                  <p className="text-xs text-green-400 mb-2 font-semibold">Allocation Preview</p>
                  <p className="text-xs text-slate-300">
                    ${parseFloat(allocateAmount).toFixed(2)} will be distributed across {selectedGoalsForAllocation.length} goal(s) 
                    based on their priority weights (High: 3x, Medium: 2x, Low: 1x).
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => setShowAllocateModal(false)} className="bg-slate-700 hover:bg-slate-600">
                Cancel
              </Button>
              <Button 
                type="button" 
                onClick={handleAllocateSavings}
                disabled={!allocateAmount || parseFloat(allocateAmount) <= 0 || selectedGoalsForAllocation.length === 0}
                className="bg-green-600 hover:bg-green-700 disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                Allocate Savings
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
