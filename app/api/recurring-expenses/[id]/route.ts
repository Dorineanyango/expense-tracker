import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import RecurringExpense from '@/models/RecurringExpense'

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    const { amount, category, description, frequency, isActive } = await request.json()
    const params = await context.params

    await connectDB()

    const recurringExpense = await RecurringExpense.findOneAndUpdate(
      { _id: params.id, userId: userId },
      { amount, category, description, frequency, isActive },
      { new: true }
    )

    if (!recurringExpense) {
      return NextResponse.json({ message: 'Recurring expense not found' }, { status: 404 })
    }

    return NextResponse.json({
      id: recurringExpense._id.toString(),
      amount: recurringExpense.amount,
      category: recurringExpense.category,
      description: recurringExpense.description,
      frequency: recurringExpense.frequency,
      nextDueDate: recurringExpense.nextDueDate,
      isActive: recurringExpense.isActive,
    })
  } catch (error) {
    console.error('Update recurring expense error:', error)
    return NextResponse.json({ message: 'Failed to update recurring expense' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    const params = await context.params

    await connectDB()

    const recurringExpense = await RecurringExpense.findOneAndDelete({
      _id: params.id,
      userId: userId,
    })

    if (!recurringExpense) {
      return NextResponse.json({ message: 'Recurring expense not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Recurring expense deleted successfully' })
  } catch (error) {
    console.error('Delete recurring expense error:', error)
    return NextResponse.json({ message: 'Failed to delete recurring expense' }, { status: 500 })
  }
}
