import { useState, type FormEvent } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Loader2, ArrowRight, BarChart3, Users, Zap, Star } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { LogoMark } from '../components/ui/Logo'
import { cn } from '../lib/utils'
import loginHero from '../assets/login-hero.png'

const features = [
  { icon: Users, text: 'Complete influencer & client database', color: 'from-blue-500 to-blue-600' },
  { icon: BarChart3, text: 'ROI and engagement analytics', color: 'from-violet-500 to-purple-600' },
  { icon: Zap, text: 'Real-time campaign tracking', color: 'from-fuchsia-500 to-pink-600' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (result.ok) {
      navigate(from, { replace: true })
    } else {
      setError(result.error ?? 'Something went wrong.')
    }
  }

  const fillDemo = () => {
    setEmail('admin@influcore.com')
    setPassword('admin123')
    setError('')
  }

  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-[1.1fr_1fr] bg-slate-50">
      {/* Brand / showcase panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-slate-950 p-10 xl:p-12 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-700 via-indigo-800 to-purple-800" />
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-400/25 blur-3xl" />
        <div className="absolute -bottom-32 -right-16 h-[28rem] w-[28rem] rounded-full bg-fuchsia-400/25 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <LogoMark size={44} />
          <div className="leading-tight">
            <p className="text-lg font-bold tracking-tight text-white">InfluCore</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">Admin Suite</p>
          </div>
        </div>

        <div className="relative my-8">
          <h1 className="text-3xl xl:text-4xl font-bold leading-tight tracking-tight">
            Manage brands, influencers &amp; campaigns in one place.
          </h1>

          {/* Hero image showcase */}
          <div className="relative mt-8">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-blue-500/30 to-fuchsia-500/30 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-blue-950/50 ring-1 ring-white/10">
              <img
                src={loginHero}
                alt="InfluCore analytics dashboard preview"
                className="w-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
            </div>

            {/* Floating rating chip */}
            <div className="absolute -bottom-4 left-4 flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 backdrop-blur-md">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-xs font-medium text-white/90">Trusted by top agencies</span>
            </div>
          </div>
        </div>

        <div className="relative space-y-3">
          {features.map(({ icon: Icon, text, color }) => (
            <div key={text} className="flex items-center gap-3">
              <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg', color)}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <span className="text-sm text-white/90">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Login form panel */}
      <div className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile hero banner */}
          <div className="mb-8 lg:hidden">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 shadow-lg">
              <img src={loginHero} alt="InfluCore dashboard preview" className="h-40 w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-3 left-4 flex items-center gap-2.5">
                <LogoMark size={38} rounded="xl" />
                <div className="leading-tight">
                  <p className="text-base font-bold tracking-tight text-white">InfluCore</p>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/70">Admin Suite</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
            <div className="mb-6">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Portal
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
              <p className="mt-1 text-sm text-slate-500">Sign in to your InfluCore admin account.</p>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@influcore.com"
                    className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <button type="button" className="text-xs font-medium text-blue-600 hover:text-blue-700">
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30"
                  />
                  Remember me
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={cn(
                  'group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70',
                )}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>

            <button
              onClick={fillDemo}
              className="mt-4 w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-xs text-slate-500 transition-colors hover:border-blue-300 hover:text-blue-600"
            >
              Use demo credentials — <span className="font-medium">admin@influcore.com</span> / admin123
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Protected by enterprise-grade encryption. Your data is safe with us.
          </p>
        </div>
      </div>
    </div>
  )
}
