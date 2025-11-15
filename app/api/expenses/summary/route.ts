import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Expense from '@/models/Expense'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const userExpenses = await Expense.find({ userId: token.value }).lean()
    
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const monthlyExpenses = userExpenses
      .filter((exp) => {
        const expDate = new Date(exp.date)
        return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear
      })
      .reduce((sum, exp) => sum + exp.amount, 0)

    const totalExpenses = userExpenses.reduce((sum, exp) => sum + exp.amount, 0)

    const categoryTotals: Record<string, number> = {}
    userExpenses.forEach((exp) => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount
    })

    const highestCategory = Object.entries(categoryTotals).length > 0
      ? Object.entries(categoryTotals).sort(([, a], [, b]) => b - a)[0][0]
      : '-'

    const recentTransactions = [...userExpenses]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map((exp: any) => ({
        id: exp._id.toString(),
        amount: exp.amount,
        category: exp.category,
        description: exp.description,
        date: exp.date,
      }))

    return NextResponse.json({
      totalExpenses,
      monthlyExpenses,
      highestCategory,
      transactionCount: userExpenses.length,
      recentTransactions,
    })
  } catch (error) {
    console.error('Get summary error:', error)
    return NextResponse.json(
      { message: 'Failed to fetch summary' },
      { status: 500 }
    )
  }
}
