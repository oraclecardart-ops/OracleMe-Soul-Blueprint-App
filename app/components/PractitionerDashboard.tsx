'use client'

import { useMemo, useState, type CSSProperties } from 'react'
import { clientPdfBase64, clientPdfFilename, downloadClientPdf } from '@/lib/client-pdf'
import { buildSessionTextExport, sessionTextFilename } from '@/lib/session-text-export'
import type { SavedSession } from '@/lib/sessions-storage'
import { buildOraclePortraitPrompt } from '@/lib/oracle-portrait-prompt'
import { OracleButton, TextActionButton } from './ui'

const CANVA_TEMPLATE_URL = 'https://canva.link/g0jfgxjlymfs2qu'

type Props = {
  sessions: SavedSession[]
  loading: boolean
  onNewSession: () => void
  onOpenSession: (session: SavedSession) => void
  onUpdateSession: (session: SavedSession) => void
  onDeleteSession: (id: string) => void
}

type ContactDraft = {
  firstName: string
  emailAddress: string
  mobileNumber: string
  consentedToSave: boolean
}

function formatWhen(ts: number) {
  return new Date(ts).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function csvValue(value: string | number | boolean | undefined) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

function exportClientData(sessions: SavedSession[]) {
  const rows = [
    [
      'First Name',
      'Email Address',
      'Mobile Number',
      'Consent',
      'Card Title',
      'Session Date',
    ],
    ...sessions.map(session => [
      session.clientFirstName || session.clientName,
      session.emailAddress || '',
      session.mobileNumber || '',
      session.consentedToSave ? 'Yes' : 'No',
      session.cardTitle,
      new Date(session.createdAt).toISOString(),
    ]),
  ]
  const csv = rows.map(row => row.map(csvValue).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'oracleme-client-data.csv'
  a.click()
  URL.revokeObjectURL(url)
}

function downloadReflectionText(session: SavedSession) {
  const blob = new Blob([buildSessionTextExport(session)], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = sessionTextFilename(session.clientFirstName || session.clientName, session.cardTitle)
  a.click()
  URL.revokeObjectURL(url)
}

function openCanvaTemplate() {
  window.open(CANVA_TEMPLATE_URL, '_blank', 'noopener,noreferrer')
}

async function resendEmail(session: SavedSession) {
  const res = await fetch('/api/send-client-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: session.emailAddress,
      clientName: session.clientFirstName || session.clientName,
      cardTitle: session.cardTitle,
      pdfBase64: clientPdfBase64(session),
      pdfFilename: clientPdfFilename(session),
    }),
  })

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error || 'Email could not be sent.')
  }
}

export function PractitionerDashboard({
  sessions,
  loading,
  onNewSession,
  onOpenSession,
  onUpdateSession,
  onDeleteSession,
}: Props) {
  const [search, setSearch] = useState('')
  const [reflectionSession, setReflectionSession] = useState<SavedSession | null>(null)
  const [editingSession, setEditingSession] = useState<SavedSession | null>(null)
  const [contactDraft, setContactDraft] = useState<ContactDraft>({
    firstName: '',
    emailAddress: '',
    mobileNumber: '',
    consentedToSave: false,
  })
  const [sendingSessionId, setSendingSessionId] = useState<string | null>(null)
  const [sentSessionId, setSentSessionId] = useState<string | null>(null)
  const [copiedPromptSessionId, setCopiedPromptSessionId] = useState<string | null>(null)
  const [emailError, setEmailError] = useState('')

  const filteredSessions = useMemo(() => {
    const term = search.trim().toLowerCase()
    const sorted = [...sessions].sort((a, b) => b.createdAt - a.createdAt)
    if (!term) return sorted
    return sorted.filter(session => {
      const haystack = [
        session.clientFirstName,
        session.clientName,
        session.emailAddress,
        session.mobileNumber,
        session.cardTitle,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(term)
    })
  }, [search, sessions])

  const handleResendEmail = async (session: SavedSession) => {
    setEmailError('')
    setSendingSessionId(session.id)
    try {
      await resendEmail(session)
      setSentSessionId(session.id)
      setTimeout(() => setSentSessionId(null), 2500)
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : 'Email could not be sent.')
    } finally {
      setSendingSessionId(null)
    }
  }

  const handleEditDetails = (session: SavedSession) => {
    setEditingSession(session)
    setContactDraft({
      firstName: session.clientFirstName || session.clientName || '',
      emailAddress: session.emailAddress || '',
      mobileNumber: session.mobileNumber || '',
      consentedToSave: Boolean(session.consentedToSave),
    })
  }

  const handleCopyPortraitPrompt = async (session: SavedSession) => {
    const prompt = session.oraclePortraitPrompt || buildOraclePortraitPrompt(session.answers)
    try {
      await navigator.clipboard.writeText(prompt)
      setCopiedPromptSessionId(session.id)
      setTimeout(() => setCopiedPromptSessionId(null), 2500)
    } catch {
      setEmailError('Could not copy the oracle portrait prompt.')
    }
  }

  const handleSaveDetails = () => {
    if (!editingSession) return
    onUpdateSession({
      ...editingSession,
      clientName: contactDraft.firstName.trim() || editingSession.clientName,
      clientFirstName: contactDraft.firstName.trim(),
      emailAddress: contactDraft.emailAddress.trim(),
      mobileNumber: contactDraft.mobileNumber.trim(),
      consentedToSave: contactDraft.consentedToSave,
    })
    setEditingSession(null)
  }

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '2rem 1.5rem 4rem', color: '#F9F0D7' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1
          style={{
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: 'clamp(2rem, 5vw, 3rem)',
            fontWeight: 300,
            color: '#F9F0D7',
            marginBottom: '0.5rem',
          }}
        >
          Practitioner Dashboard
        </h1>
        <p style={{ color: 'rgba(249,240,215,0.72)', lineHeight: 1.6, maxWidth: 560, margin: '0 auto 0.75rem' }}>
          Your client sessions appear below as visual oracle cards, newest first.
        </p>
        <p
          style={{
            color: 'rgba(249,240,215,0.56)',
            fontSize: '0.86rem',
            fontStyle: 'italic',
            margin: '0 auto 1.75rem',
          }}
        >
          Local testing mode: completed sessions are saved on this device only. No login is required yet.
        </p>
        <OracleButton onClick={onNewSession} style={{ padding: '1.1rem 3rem' }}>
          + New Client Session
        </OracleButton>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div>
          <p
            style={{
              fontFamily: 'Cinzel, Georgia, serif',
              fontSize: '0.72rem',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#D6B05D',
              marginBottom: '0.35rem',
            }}
          >
            Client sessions
          </p>
          <p
            style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: '1.2rem',
              color: '#F9F0D7',
              fontStyle: 'italic',
            }}
          >
            {sessions.length} saved reading{sessions.length === 1 ? '' : 's'}
          </p>
        </div>
        <TextActionButton
          onClick={() => exportClientData(filteredSessions)}
          disabled={filteredSessions.length === 0}
        >
          Export client data
        </TextActionButton>
      </div>

      <div
        style={{
          background: 'linear-gradient(145deg, rgba(20,18,14,0.92), rgba(8,8,8,0.82))',
          border: '1px solid rgba(245,207,126,0.28)',
          borderRadius: 16,
          padding: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <p
          style={{
              fontFamily: 'Cinzel, Georgia, serif',
            fontSize: '0.72rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: '#D6B05D',
            marginBottom: '0.45rem',
          }}
        >
          Practitioner-only tools
        </p>
        <p
          style={{
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            color: 'rgba(249,240,215,0.72)',
            fontStyle: 'italic',
            marginBottom: '0.85rem',
          }}
        >
          Oracle portrait prompts, Canva links and workflow assets stay here. They are never included in client emails.
        </p>
        <TextActionButton onClick={openCanvaTemplate}>Open Canva Template</TextActionButton>
      </div>

      <div
        style={{
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'center',
          marginBottom: '1.25rem',
          flexWrap: 'wrap',
        }}
      >
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Optional search for larger databases..."
          style={{
            flex: '0 1 360px',
            padding: '0.65rem 0.95rem',
            borderRadius: 999,
            border: '1px solid rgba(245,207,126,0.28)',
            background: 'rgba(255,255,255,0.06)',
            color: '#F9F0D7',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '0.82rem',
          }}
        />
      </div>

      {emailError && (
        <p style={{ color: '#F5B7A8', fontStyle: 'italic', marginBottom: '1rem', textAlign: 'center' }}>
          {emailError}
        </p>
      )}

      {loading ? (
        <p style={{ color: '#D6B05D', fontStyle: 'italic', textAlign: 'center' }}>Loading sessions…</p>
      ) : sessions.length === 0 ? (
        <div
          style={{
            background: 'rgba(255,255,255,0.055)',
            border: '1px solid rgba(245,207,126,0.26)',
            borderRadius: 14,
            padding: '2rem',
            textAlign: 'center',
            color: 'rgba(249,240,215,0.72)',
            fontStyle: 'italic',
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: '1.1rem',
          }}
        >
          No sessions yet. Start your first client session above.
        </div>
      ) : filteredSessions.length === 0 ? (
        <div
          style={{
            background: 'rgba(255,255,255,0.055)',
            border: '1px solid rgba(245,207,126,0.26)',
            borderRadius: 14,
            padding: '2rem',
            textAlign: 'center',
            color: 'rgba(249,240,215,0.72)',
          }}
        >
          No clients match your search.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {filteredSessions.map(session => (
            <article
              key={session.id}
              style={{
                background:
                  'linear-gradient(155deg, rgba(20,18,14,0.96), rgba(7,7,7,0.9))',
                border: '1px solid rgba(245,207,126,0.28)',
                borderRadius: 18,
                overflow: 'hidden',
                boxShadow: '0 24px 70px rgba(0,0,0,0.34), 0 0 42px rgba(214,176,93,0.08)',
              }}
            >
              <div
                style={{
                  minHeight: 160,
                  display: 'grid',
                  placeItems: 'center',
                  padding: '1.5rem',
                  background:
                    'radial-gradient(circle at 50% 40%, rgba(245,207,126,0.16), transparent 48%), rgba(255,255,255,0.03)',
                  borderBottom: '1px solid rgba(245,207,126,0.18)',
                  textAlign: 'center',
                }}
              >
                <div>
                  <p
                    style={{
                      fontFamily: 'Cormorant Garamond, Georgia, serif',
                      fontSize: '1.55rem',
                      color: '#F5CF7E',
                      fontStyle: 'italic',
                      marginBottom: '0.35rem',
                    }}
                  >
                    Oracle Portrait Prompt
                  </p>
                  <p style={{ color: 'rgba(249,240,215,0.56)', fontSize: '0.78rem', lineHeight: 1.5 }}>
                    Ready to copy into ChatGPT with the uploaded client photo.
                  </p>
                </div>
              </div>
              <div style={{ padding: '1rem' }}>
                <p
                  style={{
                    fontFamily: 'Cormorant Garamond, Georgia, serif',
                    fontSize: '1.35rem',
                    color: '#F9F0D7',
                    marginBottom: '0.2rem',
                  }}
                >
                  {session.clientFirstName || session.clientName || 'Unnamed client'}
                </p>
                <p
                  style={{
                    fontSize: '0.72rem',
                    color: '#D6B05D',
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    marginBottom: '0.45rem',
                  }}
                >
                  {session.cardTitle}
                </p>
                <p style={{ fontSize: '0.82rem', color: 'rgba(249,240,215,0.66)', marginBottom: '0.35rem' }}>
                  {formatWhen(session.createdAt)}
                </p>
                {(session.emailAddress || session.mobileNumber) && (
                  <p style={{ fontSize: '0.76rem', color: 'rgba(249,240,215,0.54)', marginBottom: '0.9rem' }}>
                    {[session.emailAddress, session.mobileNumber].filter(Boolean).join(' · ')}
                  </p>
                )}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.45rem',
                    marginBottom: '0.75rem',
                  }}
                >
                  <button type="button" onClick={() => onOpenSession(session)} style={quickActionStyle}>
                    Open Session
                  </button>
                  <button type="button" onClick={() => handleCopyPortraitPrompt(session)} style={quickActionStyle}>
                    {copiedPromptSessionId === session.id ? 'Prompt Copied' : 'Copy Prompt'}
                  </button>
                  <button type="button" onClick={openCanvaTemplate} style={quickActionStyle}>
                    Open Canva
                  </button>
                  <button type="button" onClick={() => setReflectionSession(session)} style={quickActionStyle}>
                    View Reflection
                  </button>
                  <button type="button" onClick={() => handleEditDetails(session)} style={quickActionStyle}>
                    Edit Details
                  </button>
                  <button type="button" onClick={() => downloadReflectionText(session)} style={quickActionStyle}>
                    Download Text
                  </button>
                  <button type="button" onClick={() => downloadClientPdf(session)} style={quickActionStyle}>
                    Client PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResendEmail(session)}
                    disabled={!session.emailAddress}
                    style={{
                      ...quickActionStyle,
                      gridColumn: '1 / -1',
                      opacity: session.emailAddress ? 1 : 0.45,
                      cursor: session.emailAddress ? 'pointer' : 'not-allowed',
                    }}
                  >
                    {sendingSessionId === session.id
                      ? 'Sending...'
                      : sentSessionId === session.id
                        ? 'Email Sent'
                        : 'Resend Email'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteSession(session.id)}
                  style={deleteButtonStyle}
                >
                  Delete session
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {reflectionSession && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 20,
            background: 'rgba(0,0,0,0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setReflectionSession(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: 'min(720px, 100%)',
              maxHeight: '85vh',
              overflow: 'auto',
              background: 'linear-gradient(145deg, #15120D, #070707)',
              border: '1px solid rgba(245,207,126,0.34)',
              borderRadius: 18,
              padding: '1.5rem',
              boxShadow: '0 30px 90px rgba(0,0,0,0.48)',
            }}
          >
            <p
              style={{
                fontFamily: 'Cinzel, Georgia, serif',
                fontSize: '0.72rem',
                color: '#D6B05D',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                marginBottom: '0.5rem',
              }}
            >
              Reflection · {reflectionSession.clientFirstName || reflectionSession.clientName}
            </p>
            <h2
              style={{
                fontFamily: 'Cormorant Garamond, Georgia, serif',
                fontSize: '2rem',
                fontWeight: 300,
                color: '#F9F0D7',
                marginBottom: '1rem',
              }}
            >
              {reflectionSession.cardTitle}
            </h2>
            {reflectionSession.reflection
              .split('\n\n')
              .filter(Boolean)
              .map((para, i) => (
                <p
                  key={i}
                  style={{
                    fontFamily: 'Cormorant Garamond, Georgia, serif',
                    fontSize: '1.1rem',
                    lineHeight: 1.85,
                    color: 'rgba(249,240,215,0.78)',
                    marginBottom: '1rem',
                  }}
                >
                  {para.trim()}
                </p>
              ))}
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <OracleButton onClick={() => setReflectionSession(null)} variant="ghost">
                Close
              </OracleButton>
            </div>
          </div>
        </div>
      )}

      {editingSession && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 25,
            background: 'rgba(0,0,0,0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setEditingSession(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: 'min(520px, 100%)',
              background: 'linear-gradient(145deg, #15120D, #070707)',
              border: '1px solid rgba(245,207,126,0.34)',
              borderRadius: 18,
              padding: '1.5rem',
              boxShadow: '0 30px 90px rgba(0,0,0,0.48)',
            }}
          >
            <p
              style={{
                fontSize: '0.72rem',
                color: '#D6B05D',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                marginBottom: '0.5rem',
              }}
            >
              Update client details
            </p>
            <h2
              style={{
                fontFamily: 'Cormorant Garamond, Georgia, serif',
                fontSize: '2rem',
                fontWeight: 300,
                color: '#F9F0D7',
                marginBottom: '1rem',
              }}
            >
              {editingSession.cardTitle}
            </h2>

            {[
              {
                label: 'First Name',
                type: 'text',
                value: contactDraft.firstName,
                onChange: (value: string) =>
                  setContactDraft(current => ({ ...current, firstName: value })),
              },
              {
                label: 'Email Address',
                type: 'email',
                value: contactDraft.emailAddress,
                onChange: (value: string) =>
                  setContactDraft(current => ({ ...current, emailAddress: value })),
              },
              {
                label: 'Mobile Number',
                type: 'tel',
                value: contactDraft.mobileNumber,
                onChange: (value: string) =>
                  setContactDraft(current => ({ ...current, mobileNumber: value })),
              },
            ].map(field => (
              <label key={field.label} style={{ display: 'block', marginBottom: '0.9rem' }}>
                <span
                  style={{
                    display: 'block',
                    marginBottom: '0.35rem',
                    fontSize: '0.72rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#D6B05D',
                  }}
                >
                  {field.label}
                </span>
                <input
                  type={field.type}
                  value={field.value}
                  onChange={e => field.onChange(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.85rem 1rem',
                    borderRadius: 10,
                    border: '1px solid rgba(245,207,126,0.28)',
                    background: 'rgba(255,255,255,0.06)',
                    color: '#F9F0D7',
                    fontSize: '1rem',
                    fontFamily: 'Inter, system-ui, sans-serif',
                  }}
                />
              </label>
            ))}

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.65rem',
                padding: '0.85rem 1rem',
                border: '1px solid rgba(245,207,126,0.26)',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(249,240,215,0.74)',
                lineHeight: 1.5,
                fontSize: '0.9rem',
                marginBottom: '1.25rem',
              }}
            >
              <input
                type="checkbox"
                checked={contactDraft.consentedToSave}
                onChange={e =>
                  setContactDraft(current => ({
                    ...current,
                    consentedToSave: e.target.checked,
                  }))
                }
                style={{ marginTop: 3 }}
              />
              <span>I consent to my details being saved by this practitioner.</span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
              <OracleButton onClick={() => setEditingSession(null)} variant="ghost">
                Cancel
              </OracleButton>
              <OracleButton onClick={handleSaveDetails}>Save Details</OracleButton>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const quickActionStyle: CSSProperties = {
  border: '1px solid rgba(245,207,126,0.32)',
  borderRadius: 999,
  background: 'rgba(245,207,126,0.06)',
  color: '#F5CF7E',
  padding: '0.55rem 0.65rem',
  fontSize: '0.68rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  fontFamily: 'Inter, system-ui, sans-serif',
  cursor: 'pointer',
}

const deleteButtonStyle: CSSProperties = {
  width: '100%',
  border: 'none',
  background: 'transparent',
  color: 'rgba(245,207,126,0.62)',
  fontSize: '0.68rem',
  cursor: 'pointer',
  textDecoration: 'underline',
  fontFamily: 'Inter, system-ui, sans-serif',
}
