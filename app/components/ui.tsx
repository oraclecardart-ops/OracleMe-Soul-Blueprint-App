'use client'

import { useEffect, useState, type ReactNode } from 'react'

export function Divider() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '0.5rem 0' }}>
      <div style={{ flex: 1, height: 1, background: 'linear-gradient(to right, transparent, rgba(245,207,126,0.42))' }} />
      <span style={{ color: '#F5CF7E', fontSize: '0.85rem' }}>✦</span>
      <div style={{ flex: 1, height: 1, background: 'linear-gradient(to left, transparent, rgba(245,207,126,0.42))' }} />
    </div>
  )
}

export function OracleButton({
  onClick,
  children,
  variant = 'primary',
  disabled = false,
  style: extraStyle = {},
}: {
  onClick: () => void
  children: ReactNode
  variant?: 'primary' | 'ghost'
  disabled?: boolean
  style?: React.CSSProperties
}) {
  const [hovered, setHovered] = useState(false)
  const base: React.CSSProperties =
    variant === 'primary'
      ? {
          background: disabled
            ? '#6E6045'
            : hovered
              ? 'linear-gradient(135deg, #F5CF7E, #B78A35)'
              : 'linear-gradient(135deg, #8B6828, #F5CF7E 52%, #B78A35)',
          color: '#090807',
          border: 'none',
          boxShadow: disabled ? 'none' : hovered ? '0 16px 46px rgba(214,176,93,0.3)' : '0 10px 30px rgba(214,176,93,0.22)',
          transform: disabled ? 'none' : hovered ? 'translateY(-2px)' : 'translateY(0)',
        }
      : {
          background: hovered ? 'rgba(245,207,126,0.08)' : 'transparent',
          color: '#F5CF7E',
          border: '1px solid rgba(245,207,126,0.38)',
          boxShadow: 'none',
          transform: disabled ? 'none' : hovered ? 'translateY(-1px)' : 'translateY(0)',
        }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 50,
        padding: '0.875rem 2.5rem',
        fontSize: '0.82rem',
        fontWeight: 500,
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'Inter, system-ui, sans-serif',
        transition: 'all 0.25s ease',
        opacity: disabled ? 0.65 : 1,
        ...base,
        ...extraStyle,
      }}
    >
      {children}
    </button>
  )
}

export function TextActionButton({
  onClick,
  children,
  disabled = false,
}: {
  onClick: () => void
  children: ReactNode
  disabled?: boolean
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-block',
        padding: '0.55rem 1.25rem',
        borderRadius: 50,
        border: '1px solid rgba(245,207,126,0.38)',
        fontSize: '0.7rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: disabled ? '#6E6045' : hovered ? '#F9F0D7' : '#F5CF7E',
        background: hovered && !disabled ? 'rgba(245,207,126,0.08)' : 'transparent',
        fontFamily: 'Inter, system-ui, sans-serif',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s ease',
        opacity: disabled ? 0.65 : 1,
      }}
    >
      {children}
    </button>
  )
}

export function LoadingOracle({ messages }: { messages: string[] }) {
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % messages.length), 2400)
    return () => clearInterval(t)
  }, [messages])

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '70vh',
        padding: '2rem',
        animation: 'fadeIn 0.6s ease-in-out',
      }}
    >
      <div style={{ position: 'relative', width: 100, height: 100, marginBottom: '2rem' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
          border: '1px solid rgba(245,207,126,0.3)',
            animation: 'spin 12s linear infinite',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.35rem',
            color: '#F5CF7E',
          }}
        >
          ✦
        </div>
      </div>
      <p
        key={idx}
        style={{
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '1.2rem',
          color: '#F5CF7E',
          fontStyle: 'italic',
          textAlign: 'center',
        }}
      >
        {messages[idx]}
      </p>
    </div>
  )
}

export function AppHeader({ subtitle }: { subtitle?: string }) {
  return (
    <header style={{ textAlign: 'center', padding: '1.25rem 1.5rem 0' }}>
      <div
        style={{
          width: 54,
          height: 54,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          margin: '0 auto 0.75rem',
          border: '1px solid rgba(245,207,126,0.64)',
          color: '#F5CF7E',
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '0.78rem',
          letterSpacing: '0.08em',
          background: 'radial-gradient(circle at 38% 28%, rgba(245,207,126,0.18), transparent 42%), rgba(255,255,255,0.025)',
          boxShadow: '0 0 45px rgba(214,176,93,0.14), inset 0 0 22px rgba(245,207,126,0.08)',
        }}
      >
        OM
      </div>
      <p
        style={{
          fontFamily: 'Cinzel, Georgia, serif',
          fontSize: '0.72rem',
          letterSpacing: '0.35em',
          color: '#F5CF7E',
          textTransform: 'uppercase',
          marginBottom: '0.15rem',
        }}
      >
        OracleMe · Practitioner
      </p>
      <p
        style={{
          fontFamily: 'Cormorant Garamond, Georgia, serif',
          fontSize: '1rem',
          color: '#F9F0D7',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        }}
      >
        Soul Blueprint
      </p>
      {subtitle && (
        <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'rgba(249,240,215,0.68)', fontStyle: 'italic' }}>
          {subtitle}
        </p>
      )}
    </header>
  )
}
