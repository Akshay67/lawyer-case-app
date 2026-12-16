'use client'

import { useEffect, useState, ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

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
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between p-4">
          <Link href="/dashboard" className="font-semibold">
            Case Diary
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-500 sm:inline">{email}</span>
            <button onClick={logout} className="rounded border px-3 py-1">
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