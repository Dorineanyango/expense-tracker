/**
 * User Signup API Route
 * Handles new user registration with password hashing
 */

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { setSessionCookie } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    // Connect to database
    await connectDB()

    const { email, password, username } = await request.json()

    // Validate input
    if (!email || !password || !username) {
      return NextResponse.json(
        { message: 'Email, password, and username are required' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const normalizedEmail = String(email).trim().toLowerCase()
    const existingUser = await User.findOne({ email: normalizedEmail })
    if (existingUser) {
      return NextResponse.json(
        { message: 'Email already registered' },
        { status: 400 }
      )
    }

    // Hash password with bcrypt (10 rounds)
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create new user in database
    const user = await User.create({
      email: normalizedEmail,
      password: hashedPassword,
      username,
    })

    const response = NextResponse.json({ 
      success: true,
      email: user.email 
    })
    
    // Set authentication cookie
    setSessionCookie(response, user._id.toString())
    
    return response
  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { message: 'Signup failed' },
      { status: 500 }
    )
  }
}
