import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import SavingsGoal from '@/models/SavingsGoal'
import Income from '@/models/Income'
import Expense from '@/models/Expense'

export async function GET(request: NextRequest) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    await connectDB()

    // Calculate current month's net savings
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    const [incomes, expenses, goals] = await Promise.all([
      Income.find({
        userId: userId,
        date: { $gte: startOfMonth, $lte: endOfMonth }
      }),
      Expense.find({
        userId: userId,
        date: { $gte: startOfMonth, $lte: endOfMonth }
      }),
      SavingsGoal.find({
        userId: userId,
        isCompleted: false
      })
    ])

    const totalIncome = incomes.reduce((sum, inc) => sum + inc.amount, 0)
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)
    const netSavings = totalIncome - totalExpenses

    // Calculate total allocated to goals
    const totalAllocated = goals.reduce((sum, g) => sum + g.currentAmount, 0)
    const totalTargets = goals.reduce((sum, g) => sum + g.targetAmount, 0)

    // Calculate unallocated savings
    const unallocatedSavings = netSavings - totalAllocated

    return NextResponse.json({
      netSavings,
      totalAllocated,
      unallocatedSavings,
      totalTargets,
      allocationPercentage: totalTargets > 0 ? (totalAllocated / totalTargets) * 100 : 0,
      activeGoalsCount: goals.length,
      hasUnallocated: unallocatedSavings > 0,
      canAllocate: unallocatedSavings > 0 && goals.length > 0
    })
  } catch (error) {
    console.error('Error fetching savings overview:', error)
    return NextResponse.json({ error: 'Failed to fetch savings overview' }, { status: 500 })
  }
}
