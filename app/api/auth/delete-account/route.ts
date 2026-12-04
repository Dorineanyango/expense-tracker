import { NextRequest, NextResponse } from 'next/server'
import { clearSessionCookie, requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import Expense from '@/models/Expense'
import Income from '@/models/Income'
import Budget from '@/models/Budget'
import RecurringExpense from '@/models/RecurringExpense'
import SavingsGoal from '@/models/SavingsGoal'

export async function POST(request: NextRequest) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    await connectDB()

    await Promise.all([
      Expense.deleteMany({ userId }),
      Income.deleteMany({ userId }),
      Budget.deleteMany({ userId }),
      RecurringExpense.deleteMany({ userId }),
      SavingsGoal.deleteMany({ userId }),
    ])

    // Delete user account
    await User.findByIdAndDelete(userId)

    const response = NextResponse.json({ success: true })
    clearSessionCookie(response)

    return response
  } catch (error) {
    console.error('Delete account error:', error)
    return NextResponse.json(
      { message: 'Failed to delete account' },
      { status: 500 }
    )
  }
}
