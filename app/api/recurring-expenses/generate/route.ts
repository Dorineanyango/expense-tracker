import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import RecurringExpense from '@/models/RecurringExpense'
import Expense from '@/models/Expense'

export async function POST(request: NextRequest) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    await connectDB()

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Find all active recurring expenses that are due
    const dueRecurringExpenses = await RecurringExpense.find({
      userId: userId,
      isActive: true,
      nextDueDate: { $lte: today },
    })

    let generatedCount = 0

    for (const recurring of dueRecurringExpenses) {
      // Create the expense
      await Expense.create({
        userId: userId,
        amount: recurring.amount,
        category: recurring.category,
        description: `${recurring.description} (Auto-generated)`,
        date: recurring.nextDueDate,
      })

      // Calculate next due date
      const nextDate = new Date(recurring.nextDueDate)
      switch (recurring.frequency) {
        case 'weekly':
          nextDate.setDate(nextDate.getDate() + 7)
          break
        case 'monthly':
          nextDate.setMonth(nextDate.getMonth() + 1)
          break
        case 'yearly':
          nextDate.setFullYear(nextDate.getFullYear() + 1)
          break
      }

      // Update the recurring expense with new next due date
      await RecurringExpense.findByIdAndUpdate(recurring._id, {
        nextDueDate: nextDate,
      })

      generatedCount++
    }

    return NextResponse.json({
      message: `Generated ${generatedCount} expense(s) from recurring expenses`,
      count: generatedCount,
    })
  } catch (error) {
    console.error('Generate recurring expenses error:', error)
    return NextResponse.json({ message: 'Failed to generate recurring expenses' }, { status: 500 })
  }
}
