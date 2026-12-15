import { useState, type FormEvent } from 'react'
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { Button, Input, useToast } from '@/design-system'
import { ApiError } from '@/types/api'
import { useAuth } from '../AuthContext'
import type { UserRole } from '../types'

interface LoginPageProps {
  onSuccess: (role: UserRole) => void
  onBackToSite: () => void
}

export function LoginPage({ onSuccess, onBackToSite }: LoginPageProps) {
  const { login } = useAuth()
  const { toast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      const user = await login({ email: trimmedEmail, password })
      toast({
        title: `Welcome, ${user.full_name}`,
        description: `Signed in as ${user.role}`,
        variant: 'success',
      })
      onSuccess(user.role)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to reach authentication server. Ensure backend is running.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-ivory-100 px-4 py-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-700 hover:text-charcoal-900 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to ABCX Public Website
        </button>

        <div className="rounded-sm border border-ivory-300 bg-ivory-50 p-8 shadow-[var(--shadow-luxury)]">
          <div className="text-center">
            <span className="font-serif text-3xl font-semibold tracking-wider text-charcoal-900">
              ABCX
            </span>
            <p className="mt-1 text-xs uppercase tracking-[0.22em] text-champagne-700">
              Staff &amp; Admin Portal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <Input
              label="Email Address"
              surface="luxury"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@aureliabanquets.com"
              leftIcon={<Mail className="h-4 w-4" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              surface="luxury"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              leftIcon={<Lock className="h-4 w-4" />}
              rightAddon={
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="gold"
              size="lg"
              fullWidth
              loading={submitting}
            >
              Sign In
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
