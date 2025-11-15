import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import SavingsGoal from '@/models/SavingsGoal'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') // 'active', 'completed', 'all'

    let query: any = { userId: token.value }

    if (status === 'active') {
      query.isCompleted = false
    } else if (status === 'completed') {
      query.isCompleted = true
    }

    const goals = await SavingsGoal.find(query).sort({ deadline: 1 })

    return NextResponse.json(goals.map(goal => ({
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
      createdAt: goal.createdAt,
    })))
  } catch (error) {
    console.error('Error fetching savings goals:', error)
    return NextResponse.json({ error: 'Failed to fetch savings goals' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const { name, targetAmount, currentAmount, deadline, category, priority, notes } = body

    const goal = await SavingsGoal.create({
      userId: token.value,
      name,
      targetAmount,
      currentAmount: currentAmount || 0,
      deadline,
      category,
      priority,
      notes,
    })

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
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating savings goal:', error)
    return NextResponse.json({ error: 'Failed to create savings goal' }, { status: 500 })
  }
}
