// Emails admins when a student lists a live-session request.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const resendKey = Deno.env.get('RESEND_API_KEY')
    const fromEmail = Deno.env.get('NOTIFY_FROM_EMAIL') || 'Beyond The Formula <onboarding@resend.dev>'
    const siteUrl = (Deno.env.get('SITE_URL') || 'https://beyondtheformula.org').replace(/\/$/, '')

    if (!resendKey) {
      return json({ error: 'Email notify is not configured (missing RESEND_API_KEY).' }, 503)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
    if (!supabaseUrl || !serviceKey || !anonKey) {
      return json({ error: 'Server misconfigured.' }, 500)
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Unauthorized' }, 401)

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const {
      data: { user },
      error: userErr,
    } = await userClient.auth.getUser()
    if (userErr || !user) return json({ error: 'Unauthorized' }, 401)

    const body = await req.json()
    const requestId = String(body.request_id || '')
    if (!requestId) return json({ error: 'Missing request_id.' }, 400)

    const admin = createClient(supabaseUrl, serviceKey)

    const { data: request, error: rErr } = await admin
      .from('session_requests')
      .select('id, student_id, topic_id, preferred_date, note, status')
      .eq('id', requestId)
      .maybeSingle()
    if (rErr || !request) return json({ error: 'Request not found.' }, 404)
    if (request.student_id !== user.id) {
      return json({ error: 'Only the student can trigger notify.' }, 403)
    }

    const { data: topic } = await admin
      .from('topics')
      .select('name')
      .eq('id', request.topic_id)
      .maybeSingle()

    const { data: studentProfile } = await admin
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .maybeSingle()

    const { data: admins, error: aErr } = await admin
      .from('profiles')
      .select('id')
      .eq('role', 'admin')
    if (aErr) return json({ error: 'Could not load admins.' }, 500)
    if (!admins?.length) return json({ error: 'No admins to notify.' }, 404)

    const emails: string[] = []
    for (const row of admins) {
      const { data: adminUser } = await admin.auth.admin.getUserById(row.id)
      const email = adminUser.user?.email
      if (email) emails.push(email)
    }
    if (!emails.length) return json({ error: 'No admin emails available.' }, 404)

    const studentName = studentProfile?.display_name || 'A student'
    const topicName = topic?.name || 'a topic'
    const note = (request.note || '').trim()

    const subject = `[Lesson request] ${topicName} — ${request.preferred_date}`
    const text = [
      `${studentName} requested a live session on Beyond The Formula.`,
      '',
      `Topic: ${topicName}`,
      `Preferred date: ${request.preferred_date}`,
      note ? `Note: ${note}` : 'Note: (none)',
      '',
      `Admin: ${siteUrl}/admin`,
      'Email addresses are never shown on the site.',
    ].join('\n')

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: emails,
        subject,
        text,
      }),
    })

    if (!res.ok) {
      const detail = await res.text()
      console.error('Resend error', detail)
      return json({ error: 'Failed to send request email.' }, 502)
    }

    return json({ ok: true, emailed: emails.length })
  } catch (e) {
    console.error(e)
    return json({ error: 'Unexpected error.' }, 500)
  }
})

function json(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
