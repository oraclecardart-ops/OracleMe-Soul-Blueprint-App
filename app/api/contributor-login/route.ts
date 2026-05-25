import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  let body: { email?: string; accessCode?: string }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid login request.' }, { status: 400 })
  }

  const email = body.email?.trim()
  const accessCode = body.accessCode?.trim()
  const expectedCode = process.env.CONTRIBUTOR_ACCESS_CODE || 'oracleme'

  if (!email) {
    return NextResponse.json({ error: 'Enter your contributor email.' }, { status: 400 })
  }

  if (!accessCode) {
    return NextResponse.json({ error: 'Enter your contributor access code.' }, { status: 400 })
  }

  if (accessCode !== expectedCode) {
    return NextResponse.json({ error: 'That access code is not recognised.' }, { status: 401 })
  }

  return NextResponse.json({ ok: true, contributorEmail: email })
}
