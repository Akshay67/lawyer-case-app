'use client'

import { useEffect, useState, ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import LegalBackground, { Scales } from '@/components/LegalBackground'

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [email, setEmail] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace('/login')
      } else {
        setEmail(data.user.email ?? '')
        setReady(true)
      }
    })
  }, [router])

  async function logout() {
    await supabase.auth.signOut()
    router.replace('/login')
  }

  return (
    <div className="relative min-h-screen">
      <LegalBackground variant="light" />

      <header className="border-b-4 border-gold-500 bg-navy-900 text-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between p-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Scales className="h-6 w-6 text-gold-400" />
            <span className="text-lg font-semibold" style={{ fontFamily: 'Georgia, serif' }}>
              Case Diary
            </span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-300 sm:inline">{email}</span>
            <button
              onClick={logout}
              className="rounded border border-gold-500/60 px-3 py-1 text-gold-400 hover:bg-white/10"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl p-4">
        {!ready && <p className="text-slate-600">Loading...</p>}
        <div className={ready ? '' : 'hidden'}>{children}</div>
      </main>
    </div>
  )
}