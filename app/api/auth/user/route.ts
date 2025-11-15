import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')

    if (!token) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    await connectDB()

    // Find user by ID from token
    const user = await User.findById(token.value).select('-password')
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
