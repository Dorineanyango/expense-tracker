'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard-layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Download, Loader2 } from 'lucide-react'

export default function SettingsPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [showUsernameForm, setShowUsernameForm] = useState(false)
  const [usernameMessage, setUsernameMessage] = useState('')
  const [exportLoading, setExportLoading] = useState(false)
  const [exportMessage, setExportMessage] = useState('')
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [successDialog, setSuccessDialog] = useState<{ open: boolean; message: string }>({ open: false, message: '' })

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/check')
        if (!response.ok) {
          router.push('/')
          return
        }

        const userResponse = await fetch('/api/auth/user')
        if (userResponse.ok) {
          const userData = await userResponse.json()
          setEmail(userData.email)
          setUsername(userData.username || '')
        }
      } catch (error) {
        router.push('/')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router])

  const handleExportCSV = async () => {
    setExportLoading(true)
    setExportMessage('')

    try {
      const response = await fetch('/api/expenses/export')
      if (!response.ok) throw new Error('Export failed')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      setSuccessDialog({ open: true, message: 'Expenses exported successfully!' })
    } catch (error) {
      setExportMessage('Failed to export expenses')
    } finally {
      setExportLoading(false)
    }
  }

  const handleUpdateUsername = async (e: React.FormEvent) => {
    e.preventDefault()
    setUsernameMessage('')

    if (!newUsername.trim()) {
      setUsernameMessage('Username cannot be empty')
      return
    }

    try {
      const response = await fetch('/api/auth/update-username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: newUsername }),
      })

      const data = await response.json()

      if (!response.ok) {
        setUsernameMessage(data.message || 'Failed to update username')
      } else {
        setUsername(newUsername)
        setNewUsername('')
        setShowUsernameForm(false)
        setSuccessDialog({ open: true, message: 'Username updated successfully! The page will reload to update the display.' })
        // Reload after user closes dialog
        setTimeout(() => window.location.reload(), 2000)
      }
    } catch (error) {
      setUsernameMessage('Error updating username')
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordMessage('')

    if (newPassword !== confirmPassword) {
      setPasswordMessage('New passwords do not match')
      return
    }

    if (newPassword.length < 6) {
      setPasswordMessage('Password must be at least 6 characters')
      return
    }

    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      const data = await response.json()

      if (!response.ok) {
        setPasswordMessage(data.message || 'Failed to change password')
      } else {
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setShowPasswordForm(false)
        setSuccessDialog({ open: true, message: 'Password changed successfully!' })
      }
    } catch (error) {
      setPasswordMessage('Error changing password')
    }
  }

  const handleDeleteAccount = async () => {
    try {
      const response = await fetch('/api/auth/delete-account', { method: 'POST' })
      if (response.ok) {
        await fetch('/api/auth/logout', { method: 'POST' })
        router.push('/')
      } else {
        alert('Failed to delete account')
      }
    } catch (error) {
      alert('Error deleting account')
    }
    setShowDeleteModal(false)
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-slate-400">Loading...</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <h1 className="text-3xl font-bold text-white mb-6">Settings</h1>

        <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Account Information</h2>
          <div className="space-y-4">
            <div>
              <p className="text-slate-400 text-sm font-medium">Email Address</p>
              <p className="text-white font-medium mt-1">{email || 'user@example.com'}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Username</p>
              <p className="text-white font-medium mt-1">{username || 'Not set'}</p>
              <Button
                onClick={() => setShowUsernameForm(!showUsernameForm)}
                variant="outline"
                className="mt-2 text-sm"
              >
                {showUsernameForm ? 'Cancel' : username ? 'Update Username' : 'Set Username'}
              </Button>
            </div>
            {showUsernameForm && (
              <form onSubmit={handleUpdateUsername} className="space-y-4 mt-4 p-4 bg-slate-700/50 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">
                    New Username
                  </label>
                  <Input
                    type="text"
                    placeholder="Enter your username"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    required
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  Update Username
                </Button>
              </form>
            )}
            {usernameMessage && (
              <p className={`text-sm ${
                usernameMessage.includes('successfully')
                  ? 'text-green-400'
                  : 'text-red-400'
              }`}>
                {usernameMessage}
              </p>
            )}
            <div>
              <p className="text-slate-400 text-sm font-medium">Account Status</p>
              <p className="text-green-400 font-medium mt-1">Active</p>
            </div>
          </div>
        </Card>

        <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Data Management</h2>
          <p className="text-slate-300 mb-4">
            Export all your expenses as a CSV file for backup, analysis, or import into other tools.
          </p>
          <div className="space-y-4">
            <Button
              onClick={handleExportCSV}
              disabled={exportLoading}
              className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
            >
              {exportLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export to CSV
                </>
              )}
            </Button>
            {exportMessage && (
              <p className={`text-sm ${
                exportMessage.includes('successfully')
                  ? 'text-green-400'
                  : 'text-red-400'
              }`}>
                {exportMessage}
              </p>
            )}
          </div>
        </Card>

        <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Reset Data</h2>
          <p className="text-slate-300 mb-4">
            Delete all your data (expenses, income, budgets, recurring expenses, and savings goals) to start fresh. This action cannot be undone.
          </p>
          <div className="space-y-4">
            <Button
              onClick={async () => {
                if (window.confirm('Are you sure you want to delete ALL your data? This cannot be undone!')) {
                  try {
                    const response = await fetch('/api/reset', { method: 'DELETE' })
                    if (response.ok) {
                      const data = await response.json()
                      alert(`Successfully deleted ${data.deletedCounts.total} records:\n- ${data.deletedCounts.expenses} expenses\n- ${data.deletedCounts.income} income\n- ${data.deletedCounts.budgets} budgets\n- ${data.deletedCounts.recurringExpenses} recurring expenses\n- ${data.deletedCounts.savingsGoals} savings goals`)
                      router.push('/dashboard')
                    } else {
                      alert('Failed to reset data')
                    }
                  } catch (error) {
                    alert('Error resetting data')
                  }
                }
              }}
              className="bg-orange-600 hover:bg-orange-700 flex items-center gap-2"
            >
              Reset All Data
            </Button>
          </div>
        </Card>

        <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Security</h2>
          <p className="text-slate-300 mb-4">
            Your password is securely stored using bcrypt encryption. Update it here anytime.
          </p>

          {!showPasswordForm ? (
            <Button 
              onClick={() => setShowPasswordForm(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Change Password
            </Button>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Current Password
                </label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  New Password
                </label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Confirm New Password
                </label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              {passwordMessage && (
                <p className={`text-sm ${
                  passwordMessage.includes('success')
                    ? 'text-green-400'
                    : 'text-red-400'
                }`}>
                  {passwordMessage}
                </p>
              )}
              <div className="flex gap-2">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  Update Password
                </Button>
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowPasswordForm(false)
                    setCurrentPassword('')
                    setNewPassword('')
                    setConfirmPassword('')
                    setPasswordMessage('')
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </Card>

        <Card className="bg-red-500/10 border-red-500/50 p-6">
          <h2 className="text-xl font-bold text-red-400 mb-4">Danger Zone</h2>
          <p className="text-slate-300 mb-4">
            Once you delete your account, all your expenses and data will be permanently removed. This action cannot be undone.
          </p>
          <Button
            onClick={() => setShowDeleteModal(true)}
            variant="destructive"
          >
            Delete Account
          </Button>
        </Card>

        {/* Delete Account Modal */}
        <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-red-400">Delete Account</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete your account? This will permanently remove all your expenses and data. <strong>This action cannot be undone.</strong>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteAccount}
              >
                Yes, Delete My Account
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Success Modal */}
        <Dialog open={successDialog.open} onOpenChange={(open) => setSuccessDialog({ open, message: '' })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Success</DialogTitle>
              <DialogDescription>
                {successDialog.message}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                onClick={() => setSuccessDialog({ open: false, message: '' })}
                className="bg-blue-600 hover:bg-blue-700"
              >
                OK
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
