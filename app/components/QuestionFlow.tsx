'use client'

import { useEffect, useRef } from 'react'
import { PRACTITIONER_QUESTIONS } from '@/lib/questions'
import { AppHeader, OracleButton } from './ui'

type Props = {
  currentQ: number
  currentInput: string
  error: string
  onInputChange: (value: string) => void
  onContinue: () => void
  onBack: () => void
}

export function QuestionFlow({
  currentQ,
  currentInput,
  error,
  onInputChange,
  onContinue,
  onBack,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const q = PRACTITIONER_QUESTIONS[currentQ]
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform)

  const handleOptionClick = (option: string) => {
    if (!q.multiSelect) {
      onInputChange(option)
      return
    }

    const selected = currentInput
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
    const next = selected.includes(option)
      ? selected.filter(item => item !== option)
      : [...selected, option]
    onInputChange(next.join(', '))
  }

  const selectedOptions = currentInput
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => textareaRef.current?.focus(), 120)
  }, [currentQ])

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '1rem 1.5rem 5rem', color: '#F9F0D7' }}>
      <AppHeader subtitle={`Step 2 · Question ${currentQ + 1} of ${PRACTITIONER_QUESTIONS.length}`} />

      <div
        style={{
          marginTop: '2rem',
          marginBottom: '2rem',
          background: 'linear-gradient(145deg, rgba(20,18,14,0.92), rgba(8,8,8,0.82))',
          border: '1px solid rgba(245,207,126,0.28)',
          borderRadius: 22,
          padding: '1.25rem',
          boxShadow: '0 24px 70px rgba(0,0,0,0.28)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
          <span style={{ fontSize: '0.72rem', color: '#D6B05D', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            {currentQ + 1} / {PRACTITIONER_QUESTIONS.length}
          </span>
          <span
            style={{
              fontFamily: 'Cinzel, Georgia, serif',
              color: '#F5CF7E',
              fontSize: '0.72rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            {q.category}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {PRACTITIONER_QUESTIONS.map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 2,
                background:
                  i <= currentQ
                    ? 'linear-gradient(to right, #8B6828, #F5CF7E)'
                    : 'rgba(245,207,126,0.12)',
              }}
            />
          ))}
        </div>
      </div>

      <h2
        style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: 'clamp(1.5rem, 4vw, 2.1rem)',
          fontWeight: 400,
          lineHeight: 1.35,
          color: '#F9F0D7',
          marginBottom: '0.5rem',
        }}
      >
        {q.text}
      </h2>
      <p style={{ fontSize: '0.9rem', color: 'rgba(249,240,215,0.62)', fontStyle: 'italic', marginBottom: '1.25rem' }}>{q.hint}</p>

      {q.options && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          {q.options.map(option => {
            const selected = q.multiSelect ? selectedOptions.includes(option) : currentInput === option
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleOptionClick(option)}
                style={{
                  borderRadius: 999,
                  border: selected
                    ? '1px solid rgba(245,207,126,0.72)'
                    : '1px solid rgba(245,207,126,0.34)',
                  background: selected
                    ? 'linear-gradient(135deg, rgba(245,207,126,0.22), rgba(183,138,53,0.16))'
                    : 'rgba(255,255,255,0.05)',
                  color: selected ? '#F9F0D7' : '#F5CF7E',
                  padding: '0.55rem 0.85rem',
                  fontSize: '0.78rem',
                  letterSpacing: '0.04em',
                  fontFamily: 'Inter, system-ui, sans-serif',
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
        onChange={e => onInputChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault()
            onContinue()
          }
        }}
        placeholder={q.placeholder}
        rows={4}
        style={{
          width: '100%',
          padding: '1.1rem',
          background: 'rgba(255,255,255,0.06)',
          border: `1px solid ${error ? 'rgba(245,183,168,0.72)' : 'rgba(245,207,126,0.28)'}`,
          borderRadius: 10,
          fontSize: '1.05rem',
          lineHeight: 1.7,
          fontFamily: 'Inter, system-ui, sans-serif',
          color: '#F9F0D7',
          resize: 'vertical',
        }}
      />

      {error && (
        <p style={{ marginTop: '0.5rem', color: '#F5B7A8', fontStyle: 'italic', fontSize: '0.9rem' }}>{error}</p>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '1.5rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <OracleButton onClick={onBack} variant="ghost">
          {currentQ === 0 ? '← Portrait' : 'Back'}
        </OracleButton>
        <OracleButton onClick={onContinue}>
          {currentQ === PRACTITIONER_QUESTIONS.length - 1 ? 'Create Soul Blueprint' : 'Next →'}
        </OracleButton>
      </div>

      <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.75rem', color: 'rgba(249,240,215,0.5)', fontStyle: 'italic' }}>
        {isMac ? '⌘' : 'Ctrl'}+Enter for next
      </p>
    </div>
  )
}
