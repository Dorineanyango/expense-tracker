import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'

export async function POST(request: NextRequest) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    const { username } = await request.json()

    if (!username || !username.trim()) {
      return NextResponse.json({ message: 'Username is required' }, { status: 400 })
    }

    await connectDB()

    // Find and update user
    const user = await User.findById(userId)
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
