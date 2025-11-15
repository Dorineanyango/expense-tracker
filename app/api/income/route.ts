import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Income from '@/models/Income'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const minAmount = searchParams.get('minAmount')
    const maxAmount = searchParams.get('maxAmount')

    await connectDB()

    const query: any = { userId: token.value }

    if (search) {
      query.description = { $regex: search, $options: 'i' }
    }

    if (category) {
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

    const incomes = await Income.find(query).sort({ date: -1 })

    const formatted = incomes.map(income => ({
      id: income._id.toString(),
      amount: income.amount,
      source: income.source,
      description: income.description,
      category: income.category,
      date: income.date,
    }))

    return NextResponse.json(formatted)
  } catch (error) {
    console.error('Get income error:', error)
    return NextResponse.json({ message: 'Failed to fetch income' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')
    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
    }

    const { amount, source, description, category, date } = await request.json()

    if (!amount || !source || !description || !category || !date) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 })
    }

    await connectDB()

    const income = await Income.create({
      userId: token.value,
      amount,
      source,
      description,
      category,
      date: new Date(date),
    })

    return NextResponse.json({
      id: income._id.toString(),
      amount: income.amount,
      source: income.source,
      description: income.description,
      category: income.category,
      date: income.date,
    })
  } catch (error) {
    console.error('Create income error:', error)
    return NextResponse.json({ message: 'Failed to create income' }, { status: 500 })
  }
}
