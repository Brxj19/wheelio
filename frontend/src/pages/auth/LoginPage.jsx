import React, { useState } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Helmet } from 'react-helmet-async'
import toast from 'react-hot-toast'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from './AuthLayout'
import api from '../../services/api'
import { redirectPathForRole, useAuthStore } from '../../context/AuthContext'
import { collectZodErrors, loginSchema } from '../../utils/validationSchemas'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { setAccessToken, setUser } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  async function submit(event) {
    event.preventDefault()
    const parsed = loginSchema.safeParse(form)
    if (!parsed.success) {
      setFieldErrors(collectZodErrors(parsed.error))
      return
    }
    setIsLoading(true)
    setError('')
    setFieldErrors({})
    try {
      const response = await api.post('/auth/login', form)
      const data = response.data
      setAccessToken(data.access_token)
      setUser(data.user)
      toast.success('Logged in successfully')
      const fromPath =
        typeof location.state?.from === 'string'
          ? location.state.from
          : location.state?.from?.pathname
      const next = fromPath || searchParams.get('next') || redirectPathForRole(data.user?.role)
      navigate(next, { replace: true })
    } catch (err) {
      const detail = err.response?.data?.detail
      const requiresOtp = detail?.requires_otp || err.response?.data?.requires_otp

      if (requiresOtp) {
        // Unverified account — send a fresh OTP and redirect to verify page
        const email = detail?.email || err.response?.data?.email || form.email
        try {
          await api.post('/auth/resend-otp', { email })
        } catch {
          // Ignore resend errors — the backend may have already sent one
        }
        toast('Please verify your email. A new OTP has been sent.', { icon: '✉️' })
        navigate(`/auth/verify-otp`, {
          state: { email },
          replace: false,
        })
        return
      }

      // Legacy EMAIL_NOT_VERIFIED handling (fallback)
      if (detail?.detail === 'EMAIL_NOT_VERIFIED') {
        const email = form.email
        try {
          await api.post('/auth/resend-otp', { email })
        } catch {
          // ignore
        }
        toast('Please verify your email. A new OTP has been sent.', { icon: '✉️' })
        navigate(`/auth/verify-otp`, { state: { email }, replace: false })
        return
      }

      setError(typeof detail === 'string' ? detail : err.message || 'Unable to log in. Please try again.')
      toast.error('Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout>
      <Helmet>
        <title>Login | Wheelio</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <form onSubmit={submit} className="w-full max-w-md rounded-[22px] border border-[#d9d9dd] bg-white p-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-full border border-[#d9d9dd] px-3 py-2 text-sm font-semibold text-[#17171c] transition-colors hover:border-[#17171c] hover:bg-[#f7f7f4]"
        >
          ← Back
        </button>
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#003c33]">Member access</p>
        <h2 className="mt-2 text-3xl font-display font-semibold text-[#17171c]">Log in</h2>
        <p className="mt-2 text-sm text-[#6b6b70]">Manage bookings, wallet, and trips from one secure account.</p>

        {error && (
          <div className="mt-5 rounded-[16px] border border-[#b30000]/20 bg-[#fff5f5] p-3 text-sm text-error">
            {error}
          </div>
        )}

        <label className="mt-6 block text-sm font-semibold text-[#17171c]">
          Email
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            required
            className={`mt-2 w-full rounded-full border border-[#d9d9dd] ${fieldErrors.email ? 'border-[#b30000]' : ''}`}
          />
          {fieldErrors.email && (
            <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.email}</span>
          )}
        </label>

        <label className="mt-4 block text-sm font-semibold text-[#17171c]">
          Password
          <div className="relative mt-2">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={update}
              required
              className={`w-full rounded-full border border-[#d9d9dd] pr-12 ${fieldErrors.password ? 'border-[#b30000]' : ''}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b6b70]"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {fieldErrors.password && (
            <span className="mt-1 block text-xs font-semibold text-error">{fieldErrors.password}</span>
          )}
        </label>

        <div className="mt-3 text-right">
          <Link
            className="text-sm font-semibold text-[#17171c]"
            to="/auth/forgot-password"
            state={{ email: form.email }}
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#17171c] px-4 font-semibold text-white disabled:opacity-70"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Log in'}
        </button>

        <div className="my-6 h-px bg-[#d9d9dd]" />
        <p className="text-center text-sm text-[#6b6b70]">
          New to Wheelio?{' '}
          <Link className="font-semibold text-[#17171c]" to="/auth/register">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
