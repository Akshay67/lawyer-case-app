'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatDate, whenLabel, daysUntil } from '@/lib/utils'

type CaseRow = {
  id: string
  case_number: string
  client_name: string
  court: string | null
  next_hearing_date: string | null
}

export default function DashboardPage() {
  const [cases, setCases] = useState<CaseRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('cases')
      .select('id, case_number, client_name, court, next_hearing_date')
      .eq('status', 'active')
      .order('next_hearing_date', { ascending: true, nullsFirst: false })
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setCases(data ?? [])
        setLoading(false)
      })
  }, [])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">My cases</h1>
        <Link href="/cases/new" className="rounded bg-navy-900 px-4 py-2 text-sm text-white">
          + Add case
        </Link>
      </div>

      {loading && <p>Loading cases...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && cases.length === 0 && (
        <p className="text-slate-600">No cases yet. Click &quot;Add case&quot; to create your first one.</p>
      )}

      <ul className="space-y-3">
        {cases.map((c) => {
          const n = daysUntil(c.next_hearing_date)
          const urgent = n !== null && n >= 0 && n <= 1
          const overdue = n !== null && n < 0
          return (
            <li key={c.id}>
              <Link href={`/cases/${c.id}`} className="block rounded-lg border border-l-4 border-l-gold-500 bg-white p-4 shadow-sm transition hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{c.case_number}</p>
                    <p className="text-sm text-slate-600">
                      {c.client_name}
                      {c.court ? ` · ${c.court}` : ''}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className={urgent ? 'font-semibold text-red-600' : overdue ? 'font-semibold text-orange-600' : ''}>
                      {formatDate(c.next_hearing_date)}
                    </p>
                    <p className="text-slate-500">{whenLabel(c.next_hearing_date)}</p>
                  </div>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}