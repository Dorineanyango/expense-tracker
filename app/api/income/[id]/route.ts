import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Income from '@/models/Income'

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    const { amount, source, description, category, date } = await request.json()
    const params = await context.params

    if (!amount || !source || !description || !category || !date) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 })
    }

    await connectDB()

    const income = await Income.findOneAndUpdate(
      { _id: params.id, userId: userId },
      { amount, source, description, category, date },
      { new: true }
    )

    if (!income) {
      return NextResponse.json({ message: 'Income not found' }, { status: 404 })
    }

    return NextResponse.json({
      id: income._id.toString(),
      amount: income.amount,
      source: income.source,
      description: income.description,
      category: income.category,
      date: income.date,
    })
  } catch (error) {
    console.error('Update income error:', error)
    return NextResponse.json({ message: 'Failed to update income' }, { status: 500 })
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

    const income = await Income.findOneAndDelete({
      _id: params.id,
      userId: userId,
    })

    if (!income) {
      return NextResponse.json({ message: 'Income not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Income deleted successfully' })
  } catch (error) {
    console.error('Delete income error:', error)
    return NextResponse.json({ message: 'Failed to delete income' }, { status: 500 })
  }
}
