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

    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const minAmount = searchParams.get('minAmount')
    const maxAmount = searchParams.get('maxAmount')

    // Build query
    const query: any = { userId: token.value }

    if (search) {
      query.description = { $regex: search, $options: 'i' }
    }

    if (category && category !== 'all') {
      query.category = category
    }

    if (startDate || endDate) {
      query.date = {}
      if (startDate) query.date.$gte = new Date(startDate)
      if (endDate) query.date.$lte = new Date(endDate)
    }

    if (minAmount || maxAmount) {
      query.amount = {}
      if (minAmount) query.amount.$gte = parseFloat(minAmount)
      if (maxAmount) query.amount.$lte = parseFloat(maxAmount)
    }

    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .lean()

    // Convert _id to id for frontend compatibility
    const formattedExpenses = expenses.map((exp: any) => ({
      id: exp._id.toString(),
      amount: exp.amount,
      category: exp.category,
      description: exp.description,
      date: exp.date,
    }))

    return NextResponse.json(formattedExpenses)
  } catch (error) {
    console.error('Get expenses error:', error)
    return NextResponse.json(
      { message: 'Failed to fetch expenses' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const { amount, category, description, date } = await request.json()

    if (!amount || !category || !description || !date) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }

    await connectDB()

    const expense = await Expense.create({
      userId: token.value,
      amount,
      category,
      description,
      date,
    })

    return NextResponse.json({
      id: expense._id.toString(),
      amount: expense.amount,
      category: expense.category,
      description: expense.description,
      date: expense.date,
    })
  } catch (error) {
    console.error('Create expense error:', error)
    return NextResponse.json(
      { message: 'Failed to create expense' },
      { status: 500 }
    )
  }
}
