export type ReminderCase = {
  id: string
  case_number: string
  client_name: string
  court: string | null
  next_hearing_date: string
}

function esc(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function niceDate(d: string) {
  return new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function htmlSection(title: string, cases: ReminderCase[], appUrl: string) {
  if (cases.length === 0) return ''
  const items = cases
    .map(
      (c) =>
        `<li style="margin-bottom:10px"><a href="${appUrl}/cases/${c.id}"><strong>${esc(c.case_number)}</strong></a><br>${esc(c.client_name)}${c.court ? ' &middot; ' + esc(c.court) : ''}</li>`
    )
    .join('')
  return `<h3 style="margin:16px 0 6px">${title}</h3><ul style="padding-left:18px;margin:0">${items}</ul>`
}

function textSection(title: string, cases: ReminderCase[]) {
  if (cases.length === 0) return []
  return [
    title,
    ...cases.map((c) => `- ${c.case_number} | ${c.client_name}${c.court ? ' | ' + c.court : ''}`),
    '',
  ]
}

export function buildReminderEmail(opts: {
  today: string
  tomorrow: string
  todayCases: ReminderCase[]
  tomorrowCases: ReminderCase[]
  appUrl: string
}) {
  const { today, tomorrow, todayCases, tomorrowCases, appUrl } = opts

  const parts: string[] = []
  if (todayCases.length) parts.push(`${todayCases.length} today`)
  if (tomorrowCases.length) parts.push(`${tomorrowCases.length} tomorrow`)
  const subject = `Court reminder: ${parts.join(', ')}`

  const todayTitle = `Today (${niceDate(today)})`
  const tomorrowTitle = `Tomorrow (${niceDate(tomorrow)})`

  const html = `<div style="font-family:Arial,sans-serif;max-width:560px">
  <h2 style="margin:0 0 4px">Your hearings</h2>
  ${htmlSection(todayTitle, todayCases, appUrl)}
  ${htmlSection(tomorrowTitle, tomorrowCases, appUrl)}
  <p style="margin-top:20px;color:#555;font-size:13px">After the hearing, open the case and add what happened and the next date.</p>
</div>`

  const text = [
    'Your hearings',
    '',
    ...textSection(todayTitle, todayCases),
    ...textSection(tomorrowTitle, tomorrowCases),
    'After the hearing, open the case and add what happened and the next date.',
    appUrl,
  ].join('\n')

  return { subject, html, text }
}