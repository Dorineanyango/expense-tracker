import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import Expense from '@/models/Expense'

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    // Delete all user's expenses
    await Expense.deleteMany({ userId: token.value })

    // Delete user account
    await User.findByIdAndDelete(token.value)

    const response = NextResponse.json({ success: true })
    response.cookies.delete('auth_token')

    return response
  } catch (error) {
    console.error('Delete account error:', error)
    return NextResponse.json(
      { message: 'Failed to delete account' },
      { status: 500 }
    )
  }
}
