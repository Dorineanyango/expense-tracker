import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import RecurringExpense from '@/models/RecurringExpense'
import Expense from '@/models/Expense'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
    }

    await connectDB()

    const recurringExpenses = await RecurringExpense.find({ 
      userId: token.value 
    }).sort({ nextDueDate: 1 })

    const formatted = recurringExpenses.map(re => ({
      id: re._id.toString(),
      amount: re.amount,
      category: re.category,
      description: re.description,
      frequency: re.frequency,
      nextDueDate: re.nextDueDate,
      isActive: re.isActive,
    }))

    return NextResponse.json(formatted)
  } catch (error) {
    console.error('Get recurring expenses error:', error)
    return NextResponse.json({ message: 'Failed to fetch recurring expenses' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
    }

    const { amount, category, description, frequency, startDate } = await request.json()

    if (!amount || !category || !description || !frequency || !startDate) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 })
    }

    await connectDB()

    const recurringExpense = await RecurringExpense.create({
      userId: token.value,
      amount,
      category,
      description,
      frequency,
      nextDueDate: new Date(startDate),
      isActive: true,
    })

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
    console.error('Create recurring expense error:', error)
    return NextResponse.json({ message: 'Failed to create recurring expense' }, { status: 500 })
  }
}
