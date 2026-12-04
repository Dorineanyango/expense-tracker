import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Budget from '@/models/Budget'
import Expense from '@/models/Expense'

export async function GET(request: NextRequest) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    await connectDB()

    const budgets = await Budget.find({ userId: userId }).sort({ category: 1 })

    // Get current month spending for each budget category
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    const budgetsWithSpending = await Promise.all(
      budgets.map(async (budget) => {
        const expenses = await Expense.find({
          userId: userId,
          category: budget.category,
          date: { $gte: firstDayOfMonth, $lte: lastDayOfMonth },
        })

        const spent = expenses.reduce((sum, expense) => sum + expense.amount, 0)
        const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0

        return {
          id: budget._id.toString(),
          category: budget.category,
          amount: budget.amount,
          period: budget.period,
          spent,
          remaining: budget.amount - spent,
          percentage: Math.min(percentage, 100),
          status: percentage >= 100 ? 'exceeded' : percentage >= 90 ? 'warning' : percentage >= 80 ? 'caution' : 'safe',
        }
      })
    )

    return NextResponse.json(budgetsWithSpending)
  } catch (error) {
    console.error('Get budgets error:', error)
    return NextResponse.json({ message: 'Failed to fetch budgets' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    const { category, amount, period } = await request.json()

    if (!category || !amount) {
      return NextResponse.json({ message: 'Category and amount are required' }, { status: 400 })
    }

    await connectDB()

    // Check if budget already exists for this category
    const existingBudget = await Budget.findOne({ userId: userId, category })
    if (existingBudget) {
      return NextResponse.json({ message: 'Budget for this category already exists' }, { status: 400 })
    }

    const budget = await Budget.create({
      userId: userId,
      category,
      amount,
      period: period || 'monthly',
    })

    return NextResponse.json({ 
      id: budget._id.toString(),
      category: budget.category,
      amount: budget.amount,
      period: budget.period,
    })
  } catch (error) {
    console.error('Create budget error:', error)
    return NextResponse.json({ message: 'Failed to create budget' }, { status: 500 })
  }
}
