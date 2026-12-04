import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { message: 'Password reset is unavailable until verified email recovery is configured. Sign in and change your password from Settings.' },
    { status: 501 }
  )
}
