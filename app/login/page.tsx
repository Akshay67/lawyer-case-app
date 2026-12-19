'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import LegalBackground, { Scales } from '@/components/LegalBackground'
import GavelButton from '@/components/GavelButton'

const inputClass =
  'w-full rounded-md border bg-white p-2.5 text-slate-900 focus:border-gold-500 focus:outline-none focus:ring-1 focus:ring-gold-500'

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage(error.message)
      else if (data.session) router.replace('/dashboard')
      else setMessage('Account created. Check your email to confirm, then log in.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage(error.message)
      else router.replace('/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <LegalBackground variant="dark" />

      <div className="w-full max-w-sm rounded-xl border border-gold-500/40 bg-white/95 p-6 shadow-2xl">
        <div className="mb-5 flex flex-col items-center text-center">
          <Scales className="mb-2 h-10 w-10 text-gold-500" />
          <h1 className="text-2xl font-semibold">Case Diary</h1>
          <p className="mt-1 text-sm text-slate-600">Never miss a hearing.</p>
          <p className="mt-3 text-sm font-medium text-navy-800">
            {mode === 'login' ? 'Log in to your chambers' : 'Create your account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          <GavelButton
            disabled={loading}
            className="w-full rounded-md bg-navy-900 px-4 py-2.5 font-medium text-white transition hover:bg-navy-800 disabled:opacity-50"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up'}
          </GavelButton>
        </form>

        {message && <p className="mt-3 text-sm text-red-600">{message}</p>}

        <button
          onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
          className="mt-4 text-sm text-navy-800 underline"
        >
          {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Log in'}
        </button>
      </div>
    </div>
  )
}