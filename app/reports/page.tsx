'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard-layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TrendingUp, TrendingDown, Calendar, DollarSign, Target, Download, ArrowUp, ArrowDown } from 'lucide-react'
import LoadingSpinner from '@/components/loading-spinner'

interface MonthlyData {
  month: string
  expenses: number
  income: number
  savings: number
  isPrediction?: boolean
}

interface AdvancedAnalytics {
  currentYear: number
  lastYear: number
  monthlyData: MonthlyData[]
  predictions: MonthlyData[]
  yearOverYear: {
    currentYearExpenses: number
    lastYearExpenses: number
    change: number
    currentYearIncome: number
    lastYearIncome: number
    incomeChange: number
  }
  averages: {
    monthlyExpenses: number
    monthlyIncome: number
    monthlySavings: number
  }
  topCategories: Array<{
    category: string
    amount: number
    percentage: number
  }>
  trends: {
    direction: string
    percentage: number
  }
}

export default function ReportsPage() {
  const router = useRouter()
  const [analytics, setAnalytics] = useState<AdvancedAnalytics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [view, setView] = useState<'current' | 'prediction'>('current')

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch('/api/auth/check')
        if (!response.ok) {
          router.push('/')
          return
        }

        const analyticsResponse = await fetch('/api/analytics/advanced')
        if (analyticsResponse.ok) {
          const data = await analyticsResponse.json()
          setAnalytics(data)
        }
      } catch (error) {
        router.push('/')
      } finally {
        setIsLoading(false)
      }
    }

    fetchAnalytics()
  }, [router])

  const downloadReport = () => {
    if (!analytics) return
    
    const csvContent = [
      ['Month', 'Income', 'Expenses', 'Savings'],
      ...analytics.monthlyData.map(m => [m.month, m.income, m.expenses, m.savings]),
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financial-report-${analytics.currentYear}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner 
            message="Loading analytics..." 
            submessage="Calculating year-over-year trends and predictions" 
          />
        </div>
      </DashboardLayout>
    )
  }

  if (!analytics) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-slate-400">No data available</div>
        </div>
      </DashboardLayout>
    )
  }

  const displayData = view === 'current' ? analytics.monthlyData : [...analytics.monthlyData, ...analytics.predictions]
  const maxValue = Math.max(...displayData.map(d => Math.max(d.expenses, d.income)))

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Advanced Reports & Analytics</h1>
            <p className="text-slate-400 mt-1">Detailed financial insights and predictions</p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={view === 'current' ? 'default' : 'outline'}
              onClick={() => setView('current')}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Current Year
            </Button>
            <Button
              type="button"
              variant={view === 'prediction' ? 'default' : 'outline'}
              onClick={() => setView('prediction')}
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              With Predictions
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={downloadReport}
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Year-over-Year Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Expenses YoY</p>
                <p className="text-3xl font-bold text-white mt-2">
                  ${analytics.yearOverYear.currentYearExpenses.toFixed(0)}
                </p>
                <div className={`flex items-center gap-1 mt-2 text-sm ${
                  analytics.yearOverYear.change > 0 ? 'text-red-400' : 'text-green-400'
                }`}>
                  {analytics.yearOverYear.change > 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                  {Math.abs(analytics.yearOverYear.change).toFixed(1)}% vs {analytics.lastYear}
                </div>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                analytics.yearOverYear.change > 0 ? 'bg-red-500/20' : 'bg-green-500/20'
              }`}>
                {analytics.yearOverYear.change > 0 ? (
                  <TrendingUp className="w-6 h-6 text-red-400" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-green-400" />
                )}
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Income YoY</p>
                <p className="text-3xl font-bold text-white mt-2">
                  ${analytics.yearOverYear.currentYearIncome.toFixed(0)}
                </p>
                <div className={`flex items-center gap-1 mt-2 text-sm ${
                  analytics.yearOverYear.incomeChange > 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {analytics.yearOverYear.incomeChange > 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                  {Math.abs(analytics.yearOverYear.incomeChange).toFixed(1)}% vs {analytics.lastYear}
                </div>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                analytics.yearOverYear.incomeChange > 0 ? 'bg-green-500/20' : 'bg-red-500/20'
              }`}>
                {analytics.yearOverYear.incomeChange > 0 ? (
                  <TrendingUp className="w-6 h-6 text-green-400" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-red-400" />
                )}
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Avg Monthly Expenses</p>
                <p className="text-3xl font-bold text-white mt-2">
                  ${analytics.averages.monthlyExpenses.toFixed(0)}
                </p>
                <p className="text-xs text-slate-500 mt-2">Per month</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Spending Trend</p>
                <p className="text-3xl font-bold text-white mt-2 capitalize">{analytics.trends.direction}</p>
                <p className="text-xs text-slate-500 mt-2">
                  {analytics.trends.percentage.toFixed(1)}% from average
                </p>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                analytics.trends.direction === 'increasing' ? 'bg-orange-500/20' : 'bg-green-500/20'
              }`}>
                <Target className={`w-6 h-6 ${
                  analytics.trends.direction === 'increasing' ? 'text-orange-400' : 'text-green-400'
                }`} />
              </div>
            </div>
          </Card>
        </div>

        {/* Monthly Income vs Expenses Chart */}
        <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-6">
            Income vs Expenses {view === 'prediction' && <span className="text-slate-400 text-sm">(with 3-month predictions)</span>}
          </h2>
          <div className="space-y-4">
            {displayData.map((month, index) => (
              <div key={`${month.month}-${month.isPrediction ? 'predicted' : 'actual'}-${index}`} className={month.isPrediction ? 'opacity-60' : ''}>
                <div className="flex justify-between mb-2">
                  <span className="text-slate-300 font-medium">
                    {month.month} {month.isPrediction && <span className="text-blue-400 text-xs">(Predicted)</span>}
                  </span>
                  <div className="flex gap-4 text-sm">
                    <span className="text-green-400">Income: ${month.income.toFixed(0)}</span>
                    <span className="text-red-400">Expenses: ${month.expenses.toFixed(0)}</span>
                    <span className={month.savings >= 0 ? 'text-blue-400' : 'text-orange-400'}>
                      Savings: ${month.savings.toFixed(0)}
                    </span>
                  </div>
                </div>
                <div className="relative h-8 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="absolute h-full bg-green-500/50"
                    style={{ width: `${(month.income / maxValue) * 100}%` }}
                  />
                  <div
                    className="absolute h-full bg-red-500/50"
                    style={{ width: `${(month.expenses / maxValue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Categories */}
        <Card className="bg-slate-800 border-slate-700 p-6">
          <h2 className="text-xl font-bold text-white mb-6">Top Spending Categories</h2>
          <div className="space-y-4">
            {analytics.topCategories.map((cat, i) => (
              <div key={cat.category}>
                <div className="flex justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-slate-600">#{i + 1}</span>
                    <span className="text-slate-300 font-medium">{cat.category}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-white font-semibold">${cat.amount.toFixed(2)}</span>
                    <span className="text-slate-400 text-sm ml-2">({cat.percentage.toFixed(1)}%)</span>
                  </div>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-full rounded-full transition-all"
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
