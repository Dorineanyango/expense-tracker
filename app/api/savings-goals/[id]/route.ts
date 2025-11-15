import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import SavingsGoal from '@/models/SavingsGoal'
import mongoose from 'mongoose'

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const params = await context.params
    const { id } = params
    const body = await request.json()

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid goal ID' }, { status: 400 })
    }

    const goal = await SavingsGoal.findOne({
      _id: id,
      userId: token.value,
    })

    if (!goal) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 })
    }

    const { name, targetAmount, currentAmount, deadline, category, priority, notes, isCompleted } = body

    if (name !== undefined) goal.name = name
    if (targetAmount !== undefined) goal.targetAmount = targetAmount
    if (currentAmount !== undefined) {
      goal.currentAmount = currentAmount
      // Auto-complete if target is reached
      if (currentAmount >= goal.targetAmount) {
        goal.isCompleted = true
      }
    }
    if (deadline !== undefined) goal.deadline = deadline
    if (category !== undefined) goal.category = category
    if (priority !== undefined) goal.priority = priority
    if (notes !== undefined) goal.notes = notes
    if (isCompleted !== undefined) goal.isCompleted = isCompleted

    await goal.save()

    return NextResponse.json({
      id: goal._id.toString(),
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      deadline: goal.deadline,
      category: goal.category,
      priority: goal.priority,
      isCompleted: goal.isCompleted,
      notes: goal.notes,
      progress: (goal.currentAmount / goal.targetAmount) * 100,
    })
  } catch (error) {
    console.error('Error updating savings goal:', error)
    return NextResponse.json({ error: 'Failed to update savings goal' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const params = await context.params
    const { id } = params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid goal ID' }, { status: 400 })
    }

    const goal = await SavingsGoal.findOneAndDelete({
      _id: id,
      userId: token.value,
    })

    if (!goal) {
      return NextResponse.json({ error: 'Goal not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Goal deleted successfully' })
  } catch (error) {
    console.error('Error deleting savings goal:', error)
    return NextResponse.json({ error: 'Failed to delete savings goal' }, { status: 500 })
  }
}
