import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')

    if (!token) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
    }

    const { username } = await request.json()

    if (!username || !username.trim()) {
      return NextResponse.json({ message: 'Username is required' }, { status: 400 })
    }

    await connectDB()

    // Find and update user
    const user = await User.findById(token.value)
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 })
    }

    user.username = username.trim()
    await user.save()

    return NextResponse.json({ 
      success: true,
      message: 'Username updated successfully',
      username: user.username
    })
  } catch (error) {
    console.error('Update username error:', error)
    return NextResponse.json(
      { message: 'Failed to update username' },
      { status: 500 }
    )
  }
}
