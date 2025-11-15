'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [isForgotPassword, setIsForgotPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      if (isForgotPassword) {
        // Handle password reset
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match')
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters')
        }

        const response = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, newPassword: password }),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Password reset failed')
        }

        setSuccess('Password reset successful! You can now login with your new password.')
        setTimeout(() => {
          setIsForgotPassword(false)
          setIsLogin(true)
          setPassword('')
          setConfirmPassword('')
          setSuccess('')
        }, 3000)
      } else {
        // Handle login/signup
        const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup'
        const body = isLogin 
          ? { email, password }
          : { email, password, username }
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.message || 'Authentication failed')
        }

        router.push('/dashboard')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-slate-800 border-slate-700">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="text-3xl font-bold text-white mb-2">ExpenseTrack</div>
            <p className="text-slate-400">
              {isForgotPassword ? 'Reset your password' : 'Manage your finances smartly'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Email Address
              </label>
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
              />
            </div>

            {!isLogin && !isForgotPassword && (
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Username
                </label>
                <Input
                  type="text"
                  placeholder="johndoe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                {isForgotPassword ? 'New Password' : 'Password'}
              </label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
              />
            </div>

            {isForgotPassword && (
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Confirm New Password
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                />
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-md text-red-300 text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 bg-green-500/20 border border-green-500/50 rounded-md text-green-300 text-sm">
                {success}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {isLoading ? 'Processing...' : isForgotPassword ? 'Reset Password' : isLogin ? 'Sign In' : 'Sign Up'}
            </Button>
          </form>

          {isLogin && !isForgotPassword && (
            <div className="mt-4 text-center">
              <button
                onClick={() => {
                  setIsForgotPassword(true)
                  setIsLogin(false)
                  setError('')
                  setPassword('')
                }}
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                Forgot password?
              </button>
            </div>
          )}

          <div className="mt-4 text-center">
            <p className="text-xs text-slate-500">
              {isForgotPassword ? 'Enter your email and new password' : isLogin ? 'Secure your account with a strong password' : 'Password must be at least 6 characters'}
            </p>
          </div>

          <div className="mt-6 text-center text-sm text-slate-400">
            {isForgotPassword ? (
              <>
                Remember your password?{' '}
                <button
                  onClick={() => {
                    setIsForgotPassword(false)
                    setIsLogin(true)
                    setError('')
                    setSuccess('')
                    setPassword('')
                    setConfirmPassword('')
                  }}
                  className="text-blue-400 hover:text-blue-300 font-medium"
                >
                  Sign In
                </button>
              </>
            ) : (
              <>
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <button
                  onClick={() => {
                    setIsLogin(!isLogin)
                    setError('')
                    setSuccess('')
                    setPassword('')
                  }}
                  className="text-blue-400 hover:text-blue-300 font-medium"
                >
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </button>
              </>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
