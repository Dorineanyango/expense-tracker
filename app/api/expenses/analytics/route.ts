import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Expense from '@/models/Expense'

export async function GET(request: NextRequest) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    await connectDB()

    const userExpenses = await Expense.find({ userId: userId }).lean()

    // Calculate category distribution
    const categoryDistribution: Record<string, number> = {}
    userExpenses.forEach((exp) => {
      categoryDistribution[exp.category] = (categoryDistribution[exp.category] || 0) + exp.amount
    })

    // Calculate monthly expenses
    const monthlyExpenses: Record<string, number> = {}
    userExpenses.forEach((exp) => {
      const date = new Date(exp.date)
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      monthlyExpenses[monthKey] = (monthlyExpenses[monthKey] || 0) + exp.amount
    })

    // Calculate statistics
    const averageExpense = userExpenses.length > 0
      ? userExpenses.reduce((sum, exp) => sum + exp.amount, 0) / userExpenses.length
      : 0

    const highestExpense = userExpenses.length > 0
      ? Math.max(...userExpenses.map((exp) => exp.amount))
      : 0

    const totalCategories = Object.keys(categoryDistribution).length

    return NextResponse.json({
      categoryDistribution,
      monthlyExpenses,
      stats: {
        averageExpense,
        highestExpense,
        totalCategories,
      },
    })
  } catch (error) {
    console.error('Get analytics error:', error)
    return NextResponse.json(
      { message: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
