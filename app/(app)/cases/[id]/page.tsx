'use client'

import { Suspense, useCallback, useEffect, useState, FormEvent, ChangeEvent } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { formatDate, whenLabel, todayISO } from '@/lib/utils'

type CaseRow = {
  id: string
  case_number: string
  client_name: string
  opposite_party: string | null
  court: string | null
  case_type: string | null
  next_hearing_date: string | null
  notes: string | null
}
type Hearing = {
  id: string
  hearing_date: string
  what_happened: string | null
  next_hearing_date: string | null
}
type DocRow = {
  id: string
  file_name: string
  file_path: string
  summary: string | null
  created_at: string
}

const inputClass = 'mt-1 w-full rounded border bg-white p-2 text-slate-900'

function CaseContent() {
  const { id } = useParams<{ id: string }>()

  const [c, setC] = useState<CaseRow | null>(null)
  const [hearings, setHearings] = useState<Hearing[]>([])
  const [docs, setDocs] = useState<DocRow[]>([])
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [hDate, setHDate] = useState(todayISO())
  const [hText, setHText] = useState('')
  const [hNext, setHNext] = useState('')
  const [savingH, setSavingH] = useState(false)
  const [uploading, setUploading] = useState(false)

  const load = useCallback(async () => {
    const [caseRes, hearingRes, docRes] = await Promise.all([
      supabase.from('cases').select('*').eq('id', id).single(),
      supabase
        .from('hearings')
        .select('id, hearing_date, what_happened, next_hearing_date')
        .eq('case_id', id)
        .order('hearing_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('documents')
        .select('id, file_name, file_path, summary, created_at')
        .eq('case_id', id)
        .order('created_at', { ascending: false }),
    ])

    if (caseRes.error) setError('Case not found, or you do not have access to it.')
    else setC(caseRes.data)

    setHearings(hearingRes.data ?? [])

    const docList: DocRow[] = docRes.data ?? []
    setDocs(docList)

    const urlMap: Record<string, string> = {}
    if (docList.length > 0) {
      const { data: signed } = await supabase.storage
        .from('case-documents')
        .createSignedUrls(docList.map((d) => d.file_path), 3600)
      signed?.forEach((s) => {
        if (s.path && s.signedUrl) urlMap[s.path] = s.signedUrl
      })
    }
    setUrls(urlMap)
    setLoading(false)
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  async function addHearing(e: FormEvent) {
    e.preventDefault()
    setSavingH(true)
    setError('')

    const { error: hErr } = await supabase.from('hearings').insert({
      case_id: id,
      hearing_date: hDate,
      what_happened: hText.trim() || null,
      next_hearing_date: hNext || null,
    })
    if (hErr) {
      setError(hErr.message)
      setSavingH(false)
      return
    }

    const { error: cErr } = await supabase
      .from('cases')
      .update({ next_hearing_date: hNext || null })
      .eq('id', id)
    if (cErr) setError(cErr.message)

    setHText('')
    setHNext('')
    setSavingH(false)
    await load()
  }

  async function uploadFile(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return

    setUploading(true)
    setError('')

    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) {
      setError('Please log in again.')
      setUploading(false)
      return
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `${userData.user.id}/${id}/${Date.now()}-${safeName}`

    const { error: upErr } = await supabase.storage.from('case-documents').upload(path, file)
    if (upErr) {
      setError(upErr.message)
      setUploading(false)
      input.value = ''
      return
    }

    const { error: dbErr } = await supabase.from('documents').insert({
      case_id: id,
      file_name: file.name,
      file_path: path,
      file_type: file.type,
    })
    if (dbErr) setError(dbErr.message)

    input.value = ''
    setUploading(false)
    await load()
  }

  if (loading) return <p>Loading...</p>
  if (!c) {
    return (
      <div>
        <p className="text-red-600">{error || 'Case not found.'}</p>
        <Link href="/dashboard" className="underline">Back to dashboard</Link>
      </div>
    )
  }

  const last = hearings[0]

  return (
    <div className="space-y-6">
      <Link href="/dashboard" className="text-sm underline">&larr; All cases</Link>

      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      {/* Case details */}
      <section className="rounded-lg border bg-white p-4">
        <h1 className="text-xl font-semibold">{c.case_number}</h1>
        <p className="text-slate-600">
          {c.client_name}
          {c.opposite_party ? ` vs ${c.opposite_party}` : ''}
        </p>
        <p className="text-sm text-slate-500">{[c.court, c.case_type].filter(Boolean).join(' · ')}</p>
        {c.notes && <p className="mt-2 text-sm">{c.notes}</p>}
        <div className="mt-3 rounded bg-slate-100 p-3">
          <p className="text-sm text-slate-500">Next hearing</p>
          <p className="font-semibold">
            {formatDate(c.next_hearing_date)}{' '}
            <span className="font-normal text-slate-500">({whenLabel(c.next_hearing_date)})</span>
          </p>
        </div>
      </section>

      {/* Last hearing */}
      <section className="rounded-lg border bg-white p-4">
        <h2 className="mb-2 font-semibold">What happened last time</h2>
        {last ? (
          <div className="text-sm">
            <p className="text-slate-500">{formatDate(last.hearing_date)}</p>
            <p className="mt-1 whitespace-pre-wrap">{last.what_happened || 'No notes added.'}</p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No hearing recorded yet.</p>
        )}
      </section>

      {/* Add hearing update */}
      <section className="rounded-lg border bg-white p-4">
        <h2 className="mb-2 font-semibold">Add hearing update</h2>
        <form onSubmit={addHearing} className="space-y-3">
          <label className="block text-sm">
            Hearing date
            <input type="date" required value={hDate} onChange={(e) => setHDate(e.target.value)} className={inputClass} />
          </label>
          <label className="block text-sm">
            What happened
            <textarea rows={3} value={hText} onChange={(e) => setHText(e.target.value)} className={inputClass} />
          </label>
          <label className="block text-sm">
            Next hearing date
            <input type="date" value={hNext} onChange={(e) => setHNext(e.target.value)} className={inputClass} />
            <span className="text-xs text-slate-500">
              This becomes the case&apos;s next hearing date. Leave it empty if no date is fixed yet (this clears the old date).
            </span>
          </label>
          <button disabled={savingH} className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50">
            {savingH ? 'Saving...' : 'Save update'}
          </button>
        </form>
      </section>

      {/* Hearing history */}
      <section className="rounded-lg border bg-white p-4">
        <h2 className="mb-2 font-semibold">Hearing history</h2>
        {hearings.length === 0 && <p className="text-sm text-slate-500">Nothing yet.</p>}
        <ul className="space-y-3">
          {hearings.map((h) => (
            <li key={h.id} className="border-b pb-3 text-sm last:border-0">
              <p className="font-medium">{formatDate(h.hearing_date)}</p>
              <p className="whitespace-pre-wrap">{h.what_happened || 'No notes added.'}</p>
              <p className="text-slate-500">Next date set: {formatDate(h.next_hearing_date)}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Documents */}
      <section className="rounded-lg border bg-white p-4">
        <h2 className="mb-2 font-semibold">Documents</h2>
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp,.docx"
          onChange={uploadFile}
          disabled={uploading}
          className="text-sm"
        />
        {uploading && <p className="mt-2 text-sm text-slate-500">Uploading...</p>}

        {docs.length === 0 && <p className="mt-3 text-sm text-slate-500">No documents uploaded.</p>}
        <ul className="mt-3 space-y-3">
          {docs.map((d) => (
            <li key={d.id} className="border-b pb-3 text-sm last:border-0">
              {urls[d.file_path] ? (
                <a href={urls[d.file_path]} target="_blank" rel="noreferrer" className="font-medium underline">
                  {d.file_name}
                </a>
              ) : (
                <span className="font-medium">{d.file_name}</span>
              )}
              <p className="text-slate-500">Uploaded {formatDate(d.created_at.slice(0, 10))}</p>
              <p className="mt-1 text-slate-600">
                {d.summary ? d.summary : 'Summary will appear here (Phase 4).'}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default function CasePage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <CaseContent />
    </Suspense>
  )
}
