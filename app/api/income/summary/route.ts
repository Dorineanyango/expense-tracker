import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Income from '@/models/Income'
import Expense from '@/models/Expense'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
    }

    await connectDB()

    // Get current month income
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    const monthlyIncome = await Income.find({
      userId: token.value,
      date: { $gte: firstDayOfMonth, $lte: lastDayOfMonth },
    })

    const monthlyExpenses = await Expense.find({
      userId: token.value,
      date: { $gte: firstDayOfMonth, $lte: lastDayOfMonth },
    })

    const totalIncome = monthlyIncome.reduce((sum, inc) => sum + inc.amount, 0)
    const totalExpenses = monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0)
    const netSavings = totalIncome - totalExpenses

    // Get all-time income
    const allIncome = await Income.find({ userId: token.value })
    const totalAllTimeIncome = allIncome.reduce((sum, inc) => sum + inc.amount, 0)

    // Income by category
    const incomeByCategory: Record<string, number> = {}
    monthlyIncome.forEach(inc => {
      incomeByCategory[inc.category] = (incomeByCategory[inc.category] || 0) + inc.amount
    })

    const topIncomeCategory = Object.entries(incomeByCategory).sort((a, b) => b[1] - a[1])[0]

    return NextResponse.json({
      monthlyIncome: totalIncome,
      monthlyExpenses: totalExpenses,
      netSavings,
      totalAllTimeIncome,
      topIncomeCategory: topIncomeCategory ? topIncomeCategory[0] : 'None',
      incomeByCategory,
      savingsRate: totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(1) : '0',
    })
  } catch (error) {
    console.error('Get income summary error:', error)
    return NextResponse.json({ message: 'Failed to fetch income summary' }, { status: 500 })
  }
}
