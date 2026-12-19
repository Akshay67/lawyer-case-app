import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { getAdminClient } from '@/lib/supabaseAdmin'
import { buildReminderEmail, ReminderCase } from '@/lib/reminderEmail'

type Row = ReminderCase & { lawyer_id: string }

function addDays(isoDate: string, n: number) {
  const d = new Date(isoDate + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export async function GET(request: NextRequest) {
  // 1. Only allow requests that carry the secret
  const auth = request.headers.get('authorization')
  const secret = process.env.CRON_SECRET
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Work out "today" and "tomorrow" in Indian time
  const params = request.nextUrl.searchParams
  const dateOverride = params.get('date') // testing only: ?date=2026-12-20
  const force = params.get('force') === '1' // testing only: send again
  if (dateOverride && !/^\d{4}-\d{2}-\d{2}$/.test(dateOverride)) {
    return NextResponse.json({ error: 'date must be YYYY-MM-DD' }, { status: 400 })
  }
  const today =
    dateOverride ?? new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  const tomorrow = addDays(today, 1)

  // 3. Check settings
  const resendKey = process.env.RESEND_API_KEY
  const from = process.env.REMINDER_FROM_EMAIL
  if (!resendKey || !from) {
    return NextResponse.json({ error: 'Missing RESEND_API_KEY or REMINDER_FROM_EMAIL' }, { status: 500 })
  }
  const resend = new Resend(resendKey)
  const appUrl = (process.env.APP_URL ?? 'http://localhost:3000').replace(/\/$/, '')
  const admin = getAdminClient()

  // 4. Find cases with a hearing today or tomorrow
  const { data, error } = await admin
    .from('cases')
    .select('id, lawyer_id, case_number, client_name, court, next_hearing_date')
    .eq('status', 'active')
    .in('next_hearing_date', [today, tomorrow])
    .order('case_number')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // 5. Group by lawyer
  const byLawyer = new Map<string, Row[]>()
  for (const row of (data ?? []) as Row[]) {
    const list = byLawyer.get(row.lawyer_id) ?? []
    list.push(row)
    byLawyer.set(row.lawyer_id, list)
  }

  const result = { today, tomorrow, lawyers: byLawyer.size, sent: 0, skipped: 0, failed: [] as string[] }

  // 6. One email per lawyer
  for (const [lawyerId, list] of byLawyer) {
    if (!force) {
      const { data: already } = await admin
        .from('reminder_log')
        .select('id')
        .eq('lawyer_id', lawyerId)
        .eq('remind_date', today)
        .maybeSingle()
      if (already) {
        result.skipped++
        continue
      }
    }

    const { data: userData, error: userErr } = await admin.auth.admin.getUserById(lawyerId)
    const email = userData?.user?.email
    if (userErr || !email) {
      result.failed.push(`${lawyerId}: no email found`)
      continue
    }

    const mail = buildReminderEmail({
      today,
      tomorrow,
      todayCases: list.filter((c) => c.next_hearing_date === today),
      tomorrowCases: list.filter((c) => c.next_hearing_date === tomorrow),
      appUrl,
    })

    const { error: sendErr } = await resend.emails.send({
      from,
      to: email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    })
    if (sendErr) {
      result.failed.push(`${email}: ${sendErr.message}`)
      continue
    }

    await admin
      .from('reminder_log')
      .upsert(
        { lawyer_id: lawyerId, remind_date: today, case_count: list.length },
        { onConflict: 'lawyer_id,remind_date' }
      )
    result.sent++
  }

  return NextResponse.json(result)
}