import { createHmac, timingSafeEqual } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'

const COOKIE_NAME = 'auth_token'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7

function getSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters')
  }
  return secret
}

function signature(payload: string) {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url')
}

export function createSessionToken(userId: string) {
  const payload = `${userId}.${Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS}`
  return `${payload}.${signature(payload)}`
}

export function setSessionCookie(response: NextResponse, userId: string) {
  response.cookies.set(COOKIE_NAME, createSessionToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
}

export function getSessionUserId(request: NextRequest): string | null {
  const token = request.cookies.get(COOKIE_NAME)?.value
  if (!token) return null

  const parts = token.split('.')
  if (parts.length !== 3) return null // Reject unsigned legacy ID cookies.

  const [userId, expiryText, providedSignature] = parts
  if (!/^[a-f\d]{24}$/i.test(userId) || !/^\d+$/.test(expiryText)) return null

  const expiry = Number(expiryText)
  if (!Number.isSafeInteger(expiry) || expiry <= Math.floor(Date.now() / 1000)) return null

  try {
    const expected = Buffer.from(signature(`${userId}.${expiryText}`), 'base64url')
    const actual = Buffer.from(providedSignature, 'base64url')
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null
    return userId
  } catch {
    return null
  }
}

export function requireSession(request: NextRequest): string | NextResponse {
  const userId = getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }
  return userId
}
