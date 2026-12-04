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

    const userExpenses = await Expense.find({ userId: userId })
      .sort({ date: -1 })
      .lean()

    // Create CSV content
    const headers = ['Date', 'Category', 'Description', 'Amount']
    const rows = userExpenses.map((exp) => [
      new Date(exp.date).toLocaleDateString(),
      exp.category,
      exp.description,
      exp.amount,
    ])

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n')

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename=expenses.csv',
      },
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json(
      { message: 'Failed to export expenses' },
      { status: 500 }
    )
  }
}
