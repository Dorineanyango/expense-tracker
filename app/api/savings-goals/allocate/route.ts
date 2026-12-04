import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import SavingsGoal from '@/models/SavingsGoal'
import Income from '@/models/Income'
import Expense from '@/models/Expense'

export async function POST(request: NextRequest) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    await connectDB()

    const body = await request.json()
    const { amount, goalIds } = body // Array of goal IDs to allocate to

    // Calculate current month's net savings
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    const [incomes, expenses] = await Promise.all([
      Income.find({
        userId: userId,
        date: { $gte: startOfMonth, $lte: endOfMonth }
      }),
      Expense.find({
        userId: userId,
        date: { $gte: startOfMonth, $lte: endOfMonth }
      })
    ])

    const totalIncome = incomes.reduce((sum, inc) => sum + inc.amount, 0)
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)
    const netSavings = totalIncome - totalExpenses

    // Validate amount doesn't exceed net savings
    if (amount > netSavings) {
      return NextResponse.json({ 
        error: 'Allocation amount exceeds available net savings',
        netSavings 
      }, { status: 400 })
    }

    // Get selected goals
    const goals = await SavingsGoal.find({
      _id: { $in: goalIds },
      userId: userId,
      isCompleted: false
    })

    if (goals.length === 0) {
      return NextResponse.json({ error: 'No valid goals found' }, { status: 404 })
    }

    // Allocate based on priority (high > medium > low)
    const priorityWeight = { high: 3, medium: 2, low: 1 }
    const totalWeight = goals.reduce((sum, g) => sum + priorityWeight[g.priority as keyof typeof priorityWeight], 0)

    const updates = []
    for (const goal of goals) {
      const weight = priorityWeight[goal.priority as keyof typeof priorityWeight]
      const allocation = (amount * weight) / totalWeight
      
      const newAmount = Math.min(
        goal.currentAmount + allocation,
        goal.targetAmount
      )
      
      goal.currentAmount = newAmount
      if (newAmount >= goal.targetAmount) {
        goal.isCompleted = true
      }
      await goal.save()

      updates.push({
        goalId: goal._id.toString(),
        goalName: goal.name,
        allocated: allocation,
        newTotal: newAmount
      })
    }

    return NextResponse.json({
      message: 'Savings allocated successfully',
      netSavings,
      allocated: amount,
      remaining: netSavings - amount,
      updates
    })
  } catch (error) {
    console.error('Error allocating savings:', error)
    return NextResponse.json({ error: 'Failed to allocate savings' }, { status: 500 })
  }
}
