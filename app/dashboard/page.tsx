'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard-layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DollarSign, Calendar, TrendingUp, Receipt, Utensils, Car, FileText, ShoppingBag, User, Package, AlertTriangle, PiggyBank, Wallet, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import LoadingSpinner from '@/components/loading-spinner'

interface SummaryStats {
  totalExpenses: number
  monthlyExpenses: number
  highestCategory: string
  transactionCount: number
  recentTransactions: Array<{
    id: string
    amount: number
    category: string
    description: string
    date: string
  }>
}

interface IncomeSummary {
  monthlyIncome: number
  monthlyExpenses: number
  netSavings: number
  savingsRate: string
  topIncomeCategory: string
}

interface Budget {
  id: string
  category: string
  amount: number
  spent: number
  percentage: number
  status: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<SummaryStats>({
    totalExpenses: 0,
    monthlyExpenses: 0,
    highestCategory: '-',
    transactionCount: 0,
    recentTransactions: [],
  })
  const [incomeSummary, setIncomeSummary] = useState<IncomeSummary>({
    monthlyIncome: 0,
    monthlyExpenses: 0,
    netSavings: 0,
    savingsRate: '0',
    topIncomeCategory: 'None',
  })
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/check')
        if (!response.ok) {
          router.push('/')
        } else {
          // Fetch summary stats
          const statsResponse = await fetch('/api/expenses/summary')
          if (statsResponse.ok) {
            const data = await statsResponse.json()
            setStats(data)
          }

          // Fetch income summary
          const incomeResponse = await fetch('/api/income/summary')
          if (incomeResponse.ok) {
            const data = await incomeResponse.json()
            setIncomeSummary(data)
          }

          // Fetch budgets
          const budgetsResponse = await fetch('/api/budgets')
          if (budgetsResponse.ok) {
            const data = await budgetsResponse.json()
            const warningBudgets = data.filter((b: Budget) => 
              b.status === 'warning' || b.status === 'exceeded'
            )
            setBudgets(warningBudgets)
          }
        }
      } catch (error) {
        router.push('/')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router])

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

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner message="Loading dashboard..." />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Monthly Income Card */}
          <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20 p-6 hover:border-green-500/50 transition">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Monthly Income</p>
                <p className="text-3xl font-bold text-green-400 mt-2">
                  ${incomeSummary.monthlyIncome.toFixed(2)}
                </p>
                <p className="text-xs text-green-400/60 mt-2 flex items-center gap-1">
                  <ArrowUpCircle className="w-3 h-3" />
                  {incomeSummary.topIncomeCategory}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Wallet className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </Card>

          {/* Monthly Expenses Card */}
          <Card className="bg-gradient-to-br from-red-500/10 to-red-600/10 border-red-500/20 p-6 hover:border-red-500/50 transition">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Monthly Expenses</p>
                <p className="text-3xl font-bold text-red-400 mt-2">
                  ${stats.monthlyExpenses.toFixed(2)}
                </p>
                <p className="text-xs text-red-400/60 mt-2 flex items-center gap-1">
                  <ArrowDownCircle className="w-3 h-3" />
                  {stats.highestCategory}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                <Receipt className="w-6 h-6 text-red-400" />
              </div>
            </div>
          </Card>

          {/* Net Savings Card */}
          <Card className={`${incomeSummary.netSavings >= 0 ? 'bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20' : 'bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20'} p-6 hover:border-blue-500/50 transition`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Net Savings</p>
                <p className={`text-3xl font-bold mt-2 ${incomeSummary.netSavings >= 0 ? 'text-blue-400' : 'text-orange-400'}`}>
                  ${Math.abs(incomeSummary.netSavings).toFixed(2)}
                </p>
                <p className={`text-xs mt-2 ${incomeSummary.netSavings >= 0 ? 'text-blue-400/60' : 'text-orange-400/60'}`}>
                  {incomeSummary.savingsRate}% savings rate
                </p>
              </div>
              <div className={`w-12 h-12 ${incomeSummary.netSavings >= 0 ? 'bg-blue-500/20' : 'bg-orange-500/20'} rounded-lg flex items-center justify-center`}>
                <TrendingUp className={`w-6 h-6 ${incomeSummary.netSavings >= 0 ? 'text-blue-400' : 'text-orange-400'}`} />
              </div>
            </div>
          </Card>

          {/* Transaction Count Card */}
          <Card className="bg-slate-800 border-slate-700 p-6 hover:border-purple-500/50 transition">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Transactions</p>
                <p className="text-3xl font-bold text-white mt-2">{stats.transactionCount}</p>
                <p className="text-xs text-slate-500 mt-2">Total count</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </Card>
        </div>

        {/* Budget Warnings */}
        {budgets.length > 0 && (
          <Card className="bg-orange-500/10 border-orange-500/50 p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-orange-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-orange-400 mb-2">Budget Alerts</h3>
                <div className="space-y-2">
                  {budgets.map((budget) => (
                    <div key={budget.id} className="flex items-center justify-between bg-slate-800/50 rounded-lg p-3">
                      <div>
                        <p className="text-white font-medium">{budget.category}</p>
                        <p className="text-sm text-slate-400">
                          ${budget.spent.toFixed(2)} of ${budget.amount.toFixed(2)} ({budget.percentage.toFixed(0)}%)
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        budget.status === 'exceeded' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'
                      }`}>
                        {budget.status === 'exceeded' ? 'Exceeded' : 'Warning'}
                      </span>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={() => router.push('/budgets')}
                  className="mt-4 bg-orange-600 hover:bg-orange-700"
                  size="sm"
                >
                  <PiggyBank className="w-4 h-4 mr-2" />
                  Manage Budgets
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Recent Transactions Section */}
        <Card className="bg-slate-800 border-slate-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Recent Transactions</h2>
            <Button
              onClick={() => router.push('/expenses')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              View All
            </Button>
          </div>

          {stats.recentTransactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-700/50 border-b border-slate-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-200">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-200">Category</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-200">Description</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-200">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {stats.recentTransactions.slice(0, 5).map((expense) => (
                    <tr key={expense.id} className="hover:bg-slate-700/30 transition">
                      <td className="px-4 py-3 text-slate-300 text-sm">
                        {new Date(expense.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2 text-white text-sm">
                          {getCategoryIcon(expense.category)}
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300 text-sm">{expense.description}</td>
                      <td className="px-4 py-3">
                        <span className="text-white font-semibold text-sm">${expense.amount.toFixed(2)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-slate-400 text-center py-8">
              No transactions yet. Start by adding an expense!
            </p>
          )}
        </Card>
      </div>
    </DashboardLayout>
  )
}
