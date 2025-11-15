import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Expense from '@/models/Expense'
import Income from '@/models/Income'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
    }

    await connectDB()

    const currentYear = new Date().getFullYear()
    const lastYear = currentYear - 1

    // Get expenses for current and last year
    const currentYearExpenses = await Expense.find({
      userId: token.value,
      date: {
        $gte: new Date(currentYear, 0, 1),
        $lte: new Date(currentYear, 11, 31),
      },
    })

    const lastYearExpenses = await Expense.find({
      userId: token.value,
      date: {
        $gte: new Date(lastYear, 0, 1),
        $lte: new Date(lastYear, 11, 31),
      },
    })

    // Get income for current and last year
    const currentYearIncome = await Income.find({
      userId: token.value,
      date: {
        $gte: new Date(currentYear, 0, 1),
        $lte: new Date(currentYear, 11, 31),
      },
    })

    const lastYearIncome = await Income.find({
      userId: token.value,
      date: {
        $gte: new Date(lastYear, 0, 1),
        $lte: new Date(lastYear, 11, 31),
      },
    })

    // Calculate monthly data for current year
    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const monthExpenses = currentYearExpenses.filter(
        (exp) => new Date(exp.date).getMonth() === i
      )
      const monthIncome = currentYearIncome.filter(
        (inc) => new Date(inc.date).getMonth() === i
      )
      const expenses = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0)
      const income = monthIncome.reduce((sum, inc) => sum + inc.amount, 0)

      return {
        month: new Date(currentYear, i, 1).toLocaleString('default', { month: 'short' }),
        expenses,
        income,
        savings: income - expenses,
      }
    })

    // Calculate category breakdown for current year
    const categoryBreakdown: Record<string, number> = {}
    currentYearExpenses.forEach((exp) => {
      categoryBreakdown[exp.category] = (categoryBreakdown[exp.category] || 0) + exp.amount
    })

    // Year-over-year comparison
    const currentYearTotal = currentYearExpenses.reduce((sum, exp) => sum + exp.amount, 0)
    const lastYearTotal = lastYearExpenses.reduce((sum, exp) => sum + exp.amount, 0)
    const yoyChange = lastYearTotal > 0 ? ((currentYearTotal - lastYearTotal) / lastYearTotal) * 100 : 0

    const currentYearIncomeTotal = currentYearIncome.reduce((sum, inc) => sum + inc.amount, 0)
    const lastYearIncomeTotal = lastYearIncome.reduce((sum, inc) => sum + inc.amount, 0)
    const incomeYoyChange = lastYearIncomeTotal > 0 
      ? ((currentYearIncomeTotal - lastYearIncomeTotal) / lastYearIncomeTotal) * 100 
      : 0

    // Calculate average monthly spending
    const avgMonthlyExpenses = currentYearTotal / 12
    const avgMonthlyIncome = currentYearIncomeTotal / 12

    // Predict next 3 months based on average
    const predictions = Array.from({ length: 3 }, (_, i) => {
      const futureMonth = new Date()
      futureMonth.setMonth(futureMonth.getMonth() + i + 1)
      return {
        month: futureMonth.toLocaleString('default', { month: 'short' }),
        expenses: avgMonthlyExpenses,
        income: avgMonthlyIncome,
        savings: avgMonthlyIncome - avgMonthlyExpenses,
        isPrediction: true,
      }
    })

    // Top spending categories
    const topCategories = Object.entries(categoryBreakdown)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: (amount / currentYearTotal) * 100,
      }))

    // Spending trends (detect patterns)
    const recentMonths = monthlyData.slice(-3)
    const avgRecentExpenses = recentMonths.reduce((sum, m) => sum + m.expenses, 0) / 3
    const trend = avgRecentExpenses > avgMonthlyExpenses ? 'increasing' : 'decreasing'
    const trendPercentage = ((avgRecentExpenses - avgMonthlyExpenses) / avgMonthlyExpenses) * 100

    return NextResponse.json({
      currentYear,
      lastYear,
      monthlyData,
      predictions,
      yearOverYear: {
        currentYearExpenses: currentYearTotal,
        lastYearExpenses: lastYearTotal,
        change: yoyChange,
        currentYearIncome: currentYearIncomeTotal,
        lastYearIncome: lastYearIncomeTotal,
        incomeChange: incomeYoyChange,
      },
      averages: {
        monthlyExpenses: avgMonthlyExpenses,
        monthlyIncome: avgMonthlyIncome,
        monthlySavings: avgMonthlyIncome - avgMonthlyExpenses,
      },
      topCategories,
      trends: {
        direction: trend,
        percentage: Math.abs(trendPercentage),
      },
    })
  } catch (error) {
    console.error('Get advanced analytics error:', error)
    return NextResponse.json({ message: 'Failed to fetch analytics' }, { status: 500 })
  }
}
