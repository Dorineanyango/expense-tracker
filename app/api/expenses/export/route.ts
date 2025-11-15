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

    const userExpenses = await Expense.find({ userId: token.value })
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
