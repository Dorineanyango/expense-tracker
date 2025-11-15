import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Expense from '@/models/Expense'

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const params = await context.params

    await connectDB()

    const expense = await Expense.findOneAndDelete({
      _id: params.id,
      userId: token.value,
    })

    if (!expense) {
      return NextResponse.json(
        { message: 'Expense not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete expense error:', error)
    return NextResponse.json(
      { message: 'Failed to delete expense' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { amount, category, description, date } = await request.json()
    const params = await context.params

    if (!amount || !category || !description || !date) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }

    await connectDB()

    const expense = await Expense.findOneAndUpdate(
      { _id: params.id, userId: token.value },
      { amount, category, description, date },
      { new: true }
    )

    if (!expense) {
      return NextResponse.json(
        { message: 'Expense not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      id: expense._id.toString(),
      amount: expense.amount,
      category: expense.category,
      description: expense.description,
      date: expense.date,
    })
  } catch (error) {
    console.error('Update expense error:', error)
    return NextResponse.json(
      { message: 'Failed to update expense' },
      { status: 500 }
    )
  }
}
