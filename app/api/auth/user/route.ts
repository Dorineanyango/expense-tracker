import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'

export async function GET(request: NextRequest) {
  try {
    const session = requireSession(request)
    if (session instanceof NextResponse) return session
    const userId = session

    await connectDB()

    // Find user by ID from token
    const user = await User.findById(userId).select('-password')
    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    return NextResponse.json({ 
      email: user.email,
      username: user.username,
      authenticated: true 
    })
  } catch (error) {
    console.error('User fetch error:', error)
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
}
