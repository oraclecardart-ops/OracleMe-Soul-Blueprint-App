import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'RESEND_API_KEY is not configured.' }, { status: 500 })
  }

  const from = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev'

  let body: {
    to?: string
    clientName?: string
    cardTitle?: string
    pdfBase64?: string
    pdfFilename?: string
  }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const { to, clientName, cardTitle, pdfBase64, pdfFilename } = body

  if (!to?.trim()) {
    return NextResponse.json({ error: 'Client email address is required.' }, { status: 400 })
  }

  if (!pdfBase64?.trim()) {
    return NextResponse.json({ error: 'PDF attachment is missing.' }, { status: 400 })
  }

  try {
    const name = clientName?.trim() || 'beautiful soul'
    const title = cardTitle?.trim() || 'Your Soul Blueprint'

    const result = await resend.emails.send({
      from,
      to,
      subject: `Your OracleMe Soul Blueprint: ${title}`,
      html: `
        <div style="font-family: Georgia, serif; color: #3D2420; line-height: 1.7;">
          <p>Hi ${name},</p>
          <p>Your OracleMe Soul Blueprint reflection is ready.</p>
          <p>Your personal reading PDF is attached for you to keep and return to whenever you need it.</p>
          <p>With warmth,<br />OracleMe</p>
        </div>
      `,
      text: [
        `Hi ${name},`,
        '',
        'Your OracleMe Soul Blueprint reflection is ready.',
        '',
        'Your personal reading PDF is attached for you to keep and return to whenever you need it.',
        '',
        'With warmth,',
        'OracleMe',
      ].join('\n'),
      attachments: [
        {
          filename: pdfFilename || 'oracleme-soul-blueprint.pdf',
          content: pdfBase64,
        },
      ],
    })

    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, id: result.data?.id })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Email could not be sent.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
