import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import Budget from '@/models/Budget'

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    const { amount, period } = await request.json()
    const params = await context.params

    await connectDB()

    const budget = await Budget.findOneAndUpdate(
      { _id: params.id, userId: userId },
      { amount, period },
      { new: true }
    )

    if (!budget) {
      return NextResponse.json({ message: 'Budget not found' }, { status: 404 })
    }

    return NextResponse.json({
      id: budget._id.toString(),
      category: budget.category,
      amount: budget.amount,
      period: budget.period,
    })
  } catch (error) {
    console.error('Update budget error:', error)
    return NextResponse.json({ message: 'Failed to update budget' }, { status: 500 })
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
    console.log('DELETE budget with id:', params.id)

    await connectDB()

    const budget = await Budget.findOneAndDelete({
      _id: params.id,
      userId: userId,
    })
    
    console.log('Budget found and deleted:', budget)

    if (!budget) {
      return NextResponse.json({ message: 'Budget not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Budget deleted successfully' })
  } catch (error) {
    console.error('Delete budget error:', error)
    return NextResponse.json({ message: 'Failed to delete budget' }, { status: 500 })
  }
}
