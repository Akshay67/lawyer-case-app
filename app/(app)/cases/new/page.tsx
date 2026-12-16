'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const fields = [
  { name: 'case_number', label: 'Case number *', required: true, type: 'text' },
  { name: 'client_name', label: 'Client / victim name *', required: true, type: 'text' },
  { name: 'opposite_party', label: 'Opposite party', required: false, type: 'text' },
  { name: 'court', label: 'Court', required: false, type: 'text' },
  { name: 'case_type', label: 'Case type (e.g. Civil, Criminal)', required: false, type: 'text' },
  { name: 'next_hearing_date', label: 'Next hearing date', required: false, type: 'date' },
] as const

export default function NewCasePage() {
  const router = useRouter()
  const [form, setForm] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function update(name: string, value: string) {
    setForm((f) => ({ ...f, [name]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const { data, error } = await supabase
      .from('cases')
      .insert({
        case_number: (form.case_number ?? '').trim(),
        client_name: (form.client_name ?? '').trim(),
        opposite_party: form.opposite_party?.trim() || null,
        court: form.court?.trim() || null,
        case_type: form.case_type?.trim() || null,
        next_hearing_date: form.next_hearing_date || null,
        notes: form.notes?.trim() || null,
      })
      .select('id')
      .single()

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }
    router.push(`/cases/${data.id}`)
  }

  return (
    <div>
      <Link href="/dashboard" className="text-sm underline">&larr; All cases</Link>
      <h1 className="mb-4 mt-2 text-xl font-semibold">Add new case</h1>

      <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border bg-white p-4">
        {fields.map((f) => (
          <label key={f.name} className="block text-sm">
            {f.label}
            <input
              type={f.type}
              required={f.required}
              value={form[f.name] ?? ''}
              onChange={(e) => update(f.name, e.target.value)}
              className="mt-1 w-full rounded border bg-white p-2 text-slate-900"
            />
          </label>
        ))}
        <label className="block text-sm">
          Notes
          <textarea
            rows={3}
            value={form.notes ?? ''}
            onChange={(e) => update('notes', e.target.value)}
            className="mt-1 w-full rounded border bg-white p-2 text-slate-900"
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button disabled={saving} className="w-full rounded bg-slate-900 p-2 text-white disabled:opacity-50">
          {saving ? 'Saving...' : 'Save case'}
        </button>
      </form>
    </div>
  )
}