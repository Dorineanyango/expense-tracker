import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Expense from '@/models/Expense'
import Income from '@/models/Income'
import Budget from '@/models/Budget'
import RecurringExpense from '@/models/RecurringExpense'
import SavingsGoal from '@/models/SavingsGoal'

export async function DELETE(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    // Delete all data for this user
    const userId = token.value

    const results = await Promise.all([
      Expense.deleteMany({ userId }),
      Income.deleteMany({ userId }),
      Budget.deleteMany({ userId }),
      RecurringExpense.deleteMany({ userId }),
      SavingsGoal.deleteMany({ userId })
    ])

    const totalDeleted = results.reduce((sum, result) => sum + result.deletedCount, 0)

    return NextResponse.json({ 
      message: 'All data deleted successfully',
      deletedCounts: {
        expenses: results[0].deletedCount,
        income: results[1].deletedCount,
        budgets: results[2].deletedCount,
        recurringExpenses: results[3].deletedCount,
        savingsGoals: results[4].deletedCount,
        total: totalDeleted
      }
    })
  } catch (error) {
    console.error('Error deleting data:', error)
    return NextResponse.json({ error: 'Failed to delete data' }, { status: 500 })
  }
}
