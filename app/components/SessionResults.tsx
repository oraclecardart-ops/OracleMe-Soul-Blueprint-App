'use client'

import { useState } from 'react'
import { downloadClientPdf } from '@/lib/client-pdf'
import { buildSessionTextExport, sessionTextFilename } from '@/lib/session-text-export'
import type { SessionTextPayload } from '@/lib/session-text-export'
import type { SavedSession } from '@/lib/sessions-storage'
import { AppHeader, Divider, OracleButton, TextActionButton } from './ui'

const CANVA_TEMPLATE_URL = 'https://canva.link/g0jfgxjlymfs2qu'

type Props = {
  clientName: string
  cardTitle: string
  backTitle: string
  frontPhrase: string
  reflection: string
  cardMessage: string
  oraclePortraitPrompt: string
  onDashboard: () => void
  onNewSession: () => void
}

export function SessionResults({
  clientName,
  cardTitle,
  backTitle,
  frontPhrase,
  reflection,
  cardMessage,
  oraclePortraitPrompt,
  onDashboard,
  onNewSession,
}: Props) {
  const [copiedText, setCopiedText] = useState(false)
  const [copiedPrompt, setCopiedPrompt] = useState(false)

  const textPayload: SessionTextPayload = {
    clientName,
    cardTitle,
    backTitle,
    frontPhrase,
    reflection,
    cardMessage,
    oraclePortraitPrompt,
  }

  const pdfSession: SavedSession = {
    id: 'current-session',
    createdAt: Date.now(),
    clientName,
    clientFirstName: clientName,
    cardTitle,
    backTitle,
    frontPhrase,
    reflection,
    cardMessage,
    answers: [],
    oraclePortraitPrompt,
  }

  const downloadText = () => {
    const blob = new Blob([buildSessionTextExport(textPayload)], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = sessionTextFilename(clientName, cardTitle)
    a.click()
    URL.revokeObjectURL(url)
  }

  const copyAllText = async () => {
    try {
      await navigator.clipboard.writeText(buildSessionTextExport(textPayload))
      setCopiedText(true)
      setTimeout(() => setCopiedText(false), 2500)
    } catch {
      /* ignore */
    }
  }

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(oraclePortraitPrompt)
      setCopiedPrompt(true)
      setTimeout(() => setCopiedPrompt(false), 2500)
    } catch {
      /* ignore */
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '1rem 1.5rem 5rem', color: '#F9F0D7' }}>
      <AppHeader subtitle={clientName ? `Session complete · ${clientName}` : 'Session complete'} />

      <div style={{ textAlign: 'center', margin: '2rem 0 1.5rem' }}>
        <p style={{ fontFamily: 'Cinzel, Georgia, serif', fontSize: '0.72rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#F5CF7E' }}>
          ✦ Oracle Portrait Prompt Ready ✦
        </p>
        <h2
          style={{
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
            fontWeight: 300,
            color: '#F9F0D7',
            marginTop: '0.5rem',
          }}
        >
          {cardTitle}
        </h2>
      </div>

      <section
        style={{
          background: 'linear-gradient(145deg, rgba(20,18,14,0.94), rgba(8,8,8,0.86))',
          border: '1px solid rgba(245,207,126,0.3)',
          borderRadius: 18,
          padding: '1.35rem',
          marginBottom: '1.5rem',
          boxShadow: '0 24px 70px rgba(0,0,0,0.26)',
        }}
      >
        <p
          style={{
            fontFamily: 'Cinzel, Georgia, serif',
            fontSize: '0.72rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: '#D6B05D',
            marginBottom: '0.75rem',
          }}
        >
          Oracle Portrait Prompt
        </p>
        <p style={{ color: 'rgba(249,240,215,0.68)', lineHeight: 1.7, marginBottom: '1rem' }}>
          Upload the client portrait into ChatGPT separately, then paste this prompt. The image should use
          the uploaded photo as the exact facial reference and transform only the styling and oracle world.
        </p>
        <pre
          style={{
            whiteSpace: 'pre-wrap',
            overflowX: 'auto',
            background: 'rgba(0,0,0,0.32)',
            border: '1px solid rgba(245,207,126,0.18)',
            borderRadius: 12,
            padding: '1rem',
            fontSize: '0.82rem',
            lineHeight: 1.65,
            color: '#F9F0D7',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          {oraclePortraitPrompt}
        </pre>
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <TextActionButton onClick={copyPrompt}>
            {copiedPrompt ? 'Prompt copied ✓' : 'Copy Oracle Portrait Prompt'}
          </TextActionButton>
        </div>
      </section>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '0.65rem',
          flexWrap: 'wrap',
          marginBottom: '2.5rem',
        }}
      >
        <TextActionButton onClick={downloadText}>Download all text (.txt)</TextActionButton>
        <TextActionButton onClick={() => downloadClientPdf(pdfSession)}>Download client PDF</TextActionButton>
        <TextActionButton onClick={copyAllText}>{copiedText ? 'Copied ✓' : 'Copy all text'}</TextActionButton>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <p
          style={{
            fontFamily: 'Cinzel, Georgia, serif',
            fontSize: '0.72rem',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: '#D6B05D',
            marginBottom: '0.75rem',
          }}
        >
          Card copy (for Canva)
        </p>
        <div
          style={{
            background: 'linear-gradient(145deg, rgba(20,18,14,0.92), rgba(8,8,8,0.82))',
            border: '1px solid rgba(245,207,126,0.28)',
            borderRadius: 12,
            padding: '1.25rem 1.5rem',
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: '1.05rem',
            lineHeight: 1.75,
            color: '#F9F0D7',
          }}
        >
          <p style={{ marginBottom: '1rem' }}>
            <strong style={{ fontFamily: 'Cinzel, Georgia, serif', fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#D6B05D' }}>
              Title (max 3 words)
            </strong>
            <br />
            {cardTitle}
          </p>
          <p style={{ marginBottom: '1rem' }}>
            <strong style={{ fontFamily: 'Cinzel, Georgia, serif', fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#D6B05D' }}>
              Front phrase (max 15 words)
            </strong>
            <br />
            <em>{frontPhrase}</em>
          </p>
          <p style={{ marginBottom: '1rem' }}>
            <strong style={{ fontFamily: 'Cinzel, Georgia, serif', fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#D6B05D' }}>
              Card back (100 words)
            </strong>
            <br />
            <strong>{backTitle || cardTitle}</strong>
            <br />
            <em>{cardMessage}</em>
          </p>
          <Divider />
          <p style={{ marginTop: '1rem' }}>
            <strong style={{ fontFamily: 'Cinzel, Georgia, serif', fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#D6B05D' }}>
              Intuitive reflection
            </strong>
          </p>
          {reflection.split('\n\n').filter(Boolean).map((para, i) => (
            <p key={i} style={{ marginTop: '0.75rem' }}>
              {para.trim()}
            </p>
          ))}
        </div>
      </div>

      <div
        style={{
          background: 'linear-gradient(145deg, rgba(20,18,14,0.92), rgba(8,8,8,0.82))',
          border: '1px solid rgba(245,207,126,0.28)',
          borderRadius: 14,
          padding: '1.5rem',
          textAlign: 'center',
          marginBottom: '2.5rem',
        }}
      >
        <p
          style={{
            fontFamily: 'Cinzel, Georgia, serif',
            fontSize: '0.72rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#D6B05D',
            marginBottom: '0.75rem',
          }}
        >
          Practitioner-only Canva assembly
        </p>
        <p
          style={{
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: '1.02rem',
            color: 'rgba(249,240,215,0.74)',
            fontStyle: 'italic',
            marginBottom: '1.25rem',
            lineHeight: 1.7,
          }}
        >
          Use the prompt above with the client portrait in ChatGPT, then open the Canva template, paste your text, and assemble the final card. This link is not included in client emails.
        </p>
        <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a
            href={CANVA_TEMPLATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              padding: '0.55rem 1.25rem',
              borderRadius: 50,
              border: '1px solid rgba(245,207,126,0.38)',
              fontSize: '0.7rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#F5CF7E',
              textDecoration: 'none',
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            Open Canva Template ↗
          </a>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <OracleButton onClick={onNewSession}>+ Next client</OracleButton>
        <OracleButton onClick={onDashboard} variant="ghost">
          Dashboard
        </OracleButton>
      </div>
    </div>
  )
}
