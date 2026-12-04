import { NextRequest, NextResponse } from 'next/server'
import { getSessionUserId } from '@/lib/auth'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'

export async function GET(request: NextRequest) {
  try {
    const userId = getSessionUserId(request)

    if (!userId) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    await connectDB()

    // Check if token is a valid ObjectId (24 hex characters)
    if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
      // Invalid token format (old email-based token), clear it
      const response = NextResponse.json({ authenticated: false }, { status: 401 })
      response.cookies.delete('auth_token')
      return response
    }

    // Verify user exists in database
    const user = await User.findById(userId)
    if (!user) {
      const response = NextResponse.json({ authenticated: false }, { status: 401 })
      response.cookies.delete('auth_token')
      return response
    }

    return NextResponse.json({ authenticated: true })
  } catch (error) {
    console.error('Auth check error:', error)
    const response = NextResponse.json({ authenticated: false }, { status: 401 })
    response.cookies.delete('auth_token')
    return response
  }
}
