'use client'

import { useEffect, useRef, useState } from 'react'
import { clientPdfBase64, clientPdfFilename, downloadClientPdf } from '@/lib/client-pdf'
import type { SavedSession } from '@/lib/sessions-storage'
import { buildOraclePortraitPrompt } from '@/lib/oracle-portrait-prompt'
import { LoadingOracle, OracleButton, TextActionButton } from '@/app/components/ui'

type Stage = 'welcome' | 'questions' | 'generating' | 'complete'

type PublicQuestion = {
  category: string
  text: string
  placeholder: string
  options?: string[]
  multiSelect?: boolean
}

const QUESTIONS: PublicQuestion[] = [
  {
    category: 'Energy Essence',
    text: 'If your soul had an archetype or energy, what would it be?',
    placeholder: 'A warrior, mystic, healer, creator, oracle...',
  },
  {
    category: 'Visual World',
    text: 'Where is your higher self standing? Describe the scene.',
    placeholder: 'A moonlit garden, temple, forest, ocean, mountains...',
  },
  {
    category: 'Symbols & Colours',
    text: 'What colours, animals, numbers or symbols feel connected to you?',
    placeholder: 'Colours, animals, numbers, signs, symbols...',
  },
  {
    category: 'Soul Story',
    text: 'What life experience changed you?',
    placeholder: 'The experience that shaped or changed you...',
  },
  {
    category: 'Power & Gift',
    text: 'What strength did that awaken?',
    placeholder: 'The strength, gift, or power it awakened...',
  },
  {
    category: 'Truth Statement',
    text: 'What truth do you live by now?',
    placeholder: 'The truth you live by now...',
  },
  {
    category: 'Declaration',
    text: 'Complete: I am who...',
    placeholder: 'I am who...',
  },
  {
    category: 'Message to Others',
    text: 'What would you tell someone on a similar path?',
    placeholder: 'The wisdom you would offer...',
  },
  {
    category: 'Emotional Frequency',
    text: 'How should people feel holding this card?',
    placeholder: 'Seen, calm, powerful, loved, protected...',
  },
  {
    category: 'Back Title',
    text: 'If your story had a poetic title, what would it be?',
    placeholder: 'A poetic title for your story...',
  },
]

const GENERATING_MESSAGES = [
  'Listening to your soul blueprint...',
  'Weaving your intuitive reflection...',
  'Preparing your Oracle Portrait Prompt...',
  'Preparing your PDF and email...',
]

function makeSessionId() {
  return `public-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export default function SoulBlueprintPublicPage() {
  const [stage, setStage] = useState<Stage>('welcome')
  const [firstName, setFirstName] = useState('')
  const [emailAddress, setEmailAddress] = useState('')
  const [answers, setAnswers] = useState<string[]>(Array(QUESTIONS.length).fill(''))
  const [currentQ, setCurrentQ] = useState(0)
  const [currentInput, setCurrentInput] = useState('')
  const [error, setError] = useState('')
  const [emailed, setEmailed] = useState(false)
  const [session, setSession] = useState<SavedSession | null>(null)
  const [copiedPrompt, setCopiedPrompt] = useState(false)

  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const question = QUESTIONS[currentQ]

  useEffect(() => {
    if (stage === 'questions') {
      setTimeout(() => textareaRef.current?.focus(), 120)
    }
  }, [currentQ, stage])

  const beginQuestions = () => {
    if (!firstName.trim()) {
      setError('Please enter your first name.')
      return
    }
    if (!emailAddress.trim()) {
      setError('Please enter your email address.')
      return
    }
    setError('')
    setCurrentQ(0)
    setCurrentInput(answers[0] || '')
    setStage('questions')
  }

  const handleOptionClick = (option: string) => {
    if (!question.multiSelect) {
      setCurrentInput(option)
      setError('')
      return
    }

    const selected = currentInput
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
    const next = selected.includes(option)
      ? selected.filter(item => item !== option)
      : [...selected, option]
    setCurrentInput(next.join(', '))
    setError('')
  }

  const handleQuestionContinue = async () => {
    if (!currentInput.trim()) {
      setError('Please share your answer before continuing.')
      return
    }

    const updated = [...answers]
    updated[currentQ] = currentInput.trim()
    setAnswers(updated)
    setError('')

    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1)
      setCurrentInput(updated[currentQ + 1] || '')
      return
    }

    setStage('generating')
    try {
      const reflectionRes = await fetch('/api/reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: updated }),
      })
      const reflectionData = await reflectionRes.json()
      if (!reflectionRes.ok) {
        throw new Error(reflectionData.error || 'Reflection generation failed.')
      }

      const cardTitle = reflectionData.cardTitle as string
      const backTitle = ((reflectionData.backTitle as string) || cardTitle) as string
      const frontPhrase = reflectionData.frontPhrase as string
      const reflection = reflectionData.reflection as string
      const soulSymbols = reflectionData.soulSymbols as string

      const oraclePortraitPrompt = buildOraclePortraitPrompt(updated)
      const messageRes = await fetch('/api/card-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: updated, cardTitle, backTitle }),
      })
      const messageData = await messageRes.json()
      if (!messageRes.ok) throw new Error(messageData.error || 'Guidance generation failed.')

      const nextSession: SavedSession = {
        id: makeSessionId(),
        createdAt: Date.now(),
        clientName: firstName.trim(),
        clientFirstName: firstName.trim(),
        emailAddress: emailAddress.trim(),
        cardTitle,
        backTitle,
        frontPhrase,
        reflection,
        cardMessage: messageData.message,
        soulSymbols,
        answers: updated,
        oraclePortraitPrompt,
      }

      const emailRes = await fetch('/api/send-client-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: emailAddress.trim(),
          clientName: firstName.trim(),
          cardTitle,
          pdfBase64: clientPdfBase64(nextSession),
          pdfFilename: clientPdfFilename(nextSession),
        }),
      })
      const emailData = await emailRes.json()
      if (!emailRes.ok) throw new Error(emailData.error || 'Your email could not be sent.')

      setSession(nextSession)
      setEmailed(true)
      setStage('complete')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setStage('questions')
    }
  }

  const reset = () => {
    setStage('welcome')
    setFirstName('')
    setEmailAddress('')
    setAnswers(Array(QUESTIONS.length).fill(''))
    setCurrentQ(0)
    setCurrentInput('')
    setError('')
    setEmailed(false)
    setSession(null)
    setCopiedPrompt(false)
  }

  return (
    <main style={{ minHeight: '100vh', padding: '2rem 1.5rem 5rem' }}>
      {stage === 'welcome' && (
        <section style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ color: '#C4A882', letterSpacing: '0.35em', fontSize: '0.75rem', textTransform: 'uppercase' }}>
            OracleMe Soul Blueprint
          </p>
          <h1
            style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(2.8rem, 8vw, 4.8rem)',
              fontWeight: 300,
              color: '#3D2420',
              margin: '0.8rem 0 1rem',
            }}
          >
            Begin Your Oracle Portrait
          </h1>
          <p style={{ color: '#7A5040', lineHeight: 1.8, marginBottom: '2rem' }}>
            Answer ten intuitive questions and receive your personal OracleMe Soul Blueprint reflection by email.
          </p>

          <div
            style={{
              background: 'rgba(253,246,240,0.72)',
              border: '1px solid rgba(196,168,130,0.28)',
              borderRadius: 16,
              padding: '1.5rem',
              textAlign: 'left',
              marginBottom: '1.5rem',
            }}
          >
            <label style={labelStyle}>
              First Name
              <input
                value={firstName}
                onChange={e => setFirstName(e.target.value)}
                placeholder="Your first name"
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              Email Address
              <input
                type="email"
                value={emailAddress}
                onChange={e => setEmailAddress(e.target.value)}
                placeholder="you@email.com"
                style={inputStyle}
              />
            </label>

            <p style={{ color: '#7A5040', fontSize: '0.88rem', lineHeight: 1.7, marginTop: '0.25rem' }}>
              The app will prepare a copy-ready portrait prompt. Add your photo directly in ChatGPT when creating the artwork.
            </p>
          </div>

          {error && <p style={errorStyle}>{error}</p>}
          <OracleButton onClick={beginQuestions} style={{ padding: '1.1rem 3rem' }}>
            Begin Questions
          </OracleButton>
        </section>
      )}

      {stage === 'questions' && (
        <section style={{ maxWidth: 700, margin: '0 auto' }}>
          <p style={{ color: '#C4A882', letterSpacing: '0.18em', fontSize: '0.75rem', textTransform: 'uppercase' }}>
            Question {currentQ + 1} of {QUESTIONS.length} · {question.category}
          </p>
          <h2
            style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(1.8rem, 5vw, 2.7rem)',
              fontWeight: 300,
              color: '#3D2420',
              lineHeight: 1.25,
              margin: '1rem 0',
            }}
          >
            {question.text}
          </h2>

          {question.options && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              {question.options.map(option => {
                const selected = question.multiSelect
                  ? currentInput.split(',').map(item => item.trim()).includes(option)
                  : currentInput === option
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleOptionClick(option)}
                    style={{
                      borderRadius: 999,
                      border: selected ? '1px solid rgba(181,136,127,0.75)' : '1px solid rgba(196,168,130,0.4)',
                      background: selected ? 'rgba(201,144,138,0.22)' : 'rgba(253,246,240,0.7)',
                      color: '#5C3D35',
                      padding: '0.55rem 0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
          )}

          <textarea
            ref={textareaRef}
            value={currentInput}
            onChange={e => {
              setCurrentInput(e.target.value)
              setError('')
            }}
            placeholder={question.placeholder}
            rows={5}
            style={{
              width: '100%',
              padding: '1.1rem',
              borderRadius: 12,
              border: '1px solid rgba(201,144,138,0.32)',
              background: 'rgba(253,246,240,0.78)',
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: '1.15rem',
              lineHeight: 1.7,
              color: '#3D2420',
            }}
          />
          {error && <p style={errorStyle}>{error}</p>}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginTop: '1.5rem' }}>
            <OracleButton
              onClick={() => {
                if (currentQ === 0) {
                  setStage('welcome')
                } else {
                  const prev = currentQ - 1
                  setCurrentQ(prev)
                  setCurrentInput(answers[prev] || '')
                }
              }}
              variant="ghost"
            >
              Back
            </OracleButton>
            <OracleButton onClick={handleQuestionContinue}>
              {currentQ === QUESTIONS.length - 1 ? 'Create & Email My Blueprint' : 'Next'}
            </OracleButton>
          </div>
        </section>
      )}

      {stage === 'generating' && <LoadingOracle messages={GENERATING_MESSAGES} />}

      {stage === 'complete' && session && (
        <section style={{ maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ color: '#C4A882', letterSpacing: '0.18em', textTransform: 'uppercase', fontSize: '0.75rem' }}>
            Your Soul Blueprint Is Ready
          </p>
          <h1
            style={{
              fontFamily: 'Cormorant Garamond, Georgia, serif',
              fontSize: 'clamp(2.2rem, 7vw, 3.8rem)',
              fontWeight: 300,
              color: '#3D2420',
              margin: '0.8rem 0 1rem',
            }}
          >
            {session.cardTitle}
          </h1>
          <p style={{ color: '#7A5040', lineHeight: 1.75, marginBottom: '1.5rem' }}>
            {emailed
              ? `Your personal PDF has been emailed to ${emailAddress}.`
              : 'Your reflection has been generated.'}
          </p>
          {session.oraclePortraitPrompt && (
            <section
              style={{
                background: 'rgba(253,246,240,0.72)',
                border: '1px solid rgba(196,168,130,0.28)',
                borderRadius: 14,
                padding: '1rem 1.1rem',
                margin: '0 auto 1.5rem',
                maxWidth: 680,
                textAlign: 'left',
                color: '#5C3D35',
              }}
            >
              <p
                style={{
                  fontFamily: 'Cinzel, Georgia, serif',
                  fontSize: '0.75rem',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#9B7060',
                  marginBottom: '0.75rem',
                }}
              >
                Oracle Portrait Prompt
              </p>
              <div style={{ marginTop: '1rem', fontSize: '0.82rem', lineHeight: 1.7 }}>
                <p style={{ marginBottom: '0.75rem' }}>
                  Upload your portrait into ChatGPT separately, then paste this prompt.
                </p>
                <pre
                  style={{
                    whiteSpace: 'pre-wrap',
                    overflowX: 'auto',
                    background: 'rgba(61,36,32,0.05)',
                    borderRadius: 10,
                    padding: '0.85rem',
                    fontSize: '0.78rem',
                    lineHeight: 1.55,
                    color: '#3D2420',
                  }}
                >
                  {session.oraclePortraitPrompt}
                </pre>
                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                  <TextActionButton
                    onClick={async () => {
                      await navigator.clipboard.writeText(session.oraclePortraitPrompt || '')
                      setCopiedPrompt(true)
                      setTimeout(() => setCopiedPrompt(false), 2500)
                    }}
                  >
                    {copiedPrompt ? 'Prompt copied ✓' : 'Copy Oracle Portrait Prompt'}
                  </TextActionButton>
                </div>
              </div>
            </section>
          )}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <TextActionButton onClick={() => downloadClientPdf(session)}>
              Download PDF
            </TextActionButton>
            <TextActionButton onClick={reset}>Start Again</TextActionButton>
          </div>
        </section>
      )}
    </main>
  )
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  color: '#7A5040',
  fontSize: '0.8rem',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  marginBottom: '1rem',
}

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  marginTop: '0.35rem',
  padding: '0.85rem 1rem',
  borderRadius: 10,
  border: '1px solid rgba(201,144,138,0.35)',
  background: 'rgba(255,255,255,0.55)',
  fontSize: '1rem',
  fontFamily: 'Inter, system-ui, sans-serif',
  color: '#3D2420',
}

const errorStyle: React.CSSProperties = {
  color: '#B5887F',
  fontStyle: 'italic',
  margin: '0.75rem 0 1rem',
}
