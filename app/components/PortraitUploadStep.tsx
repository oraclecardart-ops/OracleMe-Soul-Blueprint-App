'use client'

import { type ChangeEvent, type RefObject } from 'react'
import { CARD_HEIGHT_IN, CARD_WIDTH_IN } from '@/lib/card-dimensions'

type Props = {
  portraitInputRef: RefObject<HTMLInputElement>
  portraitPreviewUrl: string
  portraitUploading: boolean
  error: string
  onPortraitSelect: (e: ChangeEvent<HTMLInputElement>) => void
  onBack: () => void
  onGenerate: () => void
}

function OracleButton({
  onClick,
  children,
  variant = 'primary',
  style: extraStyle = {},
}: {
  onClick: () => void
  children: React.ReactNode
  variant?: 'primary' | 'ghost'
  style?: React.CSSProperties
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        borderRadius: 50,
        padding: variant === 'primary' ? '1rem 2.5rem' : '0.75rem 1.75rem',
        fontSize: '0.82rem',
        fontWeight: 500,
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        cursor: 'pointer',
        fontFamily: 'Inter, system-ui, sans-serif',
        background:
          variant === 'primary'
            ? 'linear-gradient(135deg, #C9908A, #B5887F)'
            : 'transparent',
        color: variant === 'primary' ? 'white' : '#8B6050',
        border: variant === 'primary' ? 'none' : '1px solid rgba(196,168,130,0.45)',
        boxShadow: variant === 'primary' ? '0 6px 24px rgba(181,136,127,0.28)' : 'none',
        ...extraStyle,
      }}
    >
      {children}
    </button>
  )
}

function TextActionButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'inline-block',
        padding: '0.55rem 1.25rem',
        borderRadius: 50,
        border: '1px solid rgba(196,168,130,0.45)',
        fontSize: '0.7rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: '#9B7060',
        background: 'transparent',
        fontFamily: 'Inter, system-ui, sans-serif',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  )
}

export function PortraitUploadStep({
  portraitInputRef,
  portraitPreviewUrl,
  portraitUploading,
  error,
  onPortraitSelect,
  onBack,
  onGenerate,
}: Props) {
  return (
    <div
      style={{
        maxWidth: 620,
        margin: '0 auto',
        padding: '3rem 1.5rem 6rem',
        animation: 'fadeIn 0.6s ease-in-out',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <p
          style={{
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: '0.8rem',
            letterSpacing: '0.35em',
            color: '#C4A882',
            textTransform: 'uppercase',
            marginBottom: '0.8rem',
          }}
        >
          ✦ &nbsp; Your Portrait &nbsp; ✦
        </p>
        <h2
          style={{
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            fontSize: 'clamp(1.75rem, 4vw, 2.4rem)',
            fontWeight: 300,
            color: '#3D2420',
            marginBottom: '1rem',
          }}
        >
          Upload Your Photo
        </h2>
        <p
          style={{
            fontSize: '0.95rem',
            lineHeight: 1.75,
            color: '#7A5040',
            maxWidth: 480,
            margin: '0 auto',
          }}
        >
          Choose a clear, front-facing portrait. Your likeness will be preserved and transformed
          into your oracle card artwork — a print-ready {CARD_WIDTH_IN} × {CARD_HEIGHT_IN} inch
          portrait card.
        </p>
      </div>

      <input
        ref={portraitInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onPortraitSelect}
        style={{ display: 'none' }}
      />

      <button
        type="button"
        onClick={() => portraitInputRef.current?.click()}
        disabled={portraitUploading}
        style={{
          display: 'block',
          width: '100%',
          maxWidth: 360,
          margin: '0 auto 2rem',
          aspectRatio: '3/4',
          borderRadius: 16,
          border: portraitPreviewUrl
            ? '2px solid rgba(196,168,130,0.55)'
            : '2px dashed rgba(201,144,138,0.45)',
          background: 'rgba(253,246,240,0.75)',
          cursor: portraitUploading ? 'wait' : 'pointer',
          overflow: 'hidden',
          padding: 0,
        }}
      >
        {portraitPreviewUrl ? (
          <img
            src={portraitPreviewUrl}
            alt="Your portrait preview"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              padding: '2rem',
              color: '#9B7060',
            }}
          >
            <span style={{ fontSize: '2rem', marginBottom: '0.75rem', color: '#C4A882' }}>✦</span>
            <span
              style={{
                fontFamily: 'Cormorant Garamond, Georgia, serif',
                fontSize: '1.15rem',
                fontStyle: 'italic',
              }}
            >
              {portraitUploading ? 'Preparing your photo...' : 'Tap to upload portrait'}
            </span>
            <span style={{ fontSize: '0.75rem', marginTop: '0.5rem', opacity: 0.85 }}>
              JPG, PNG or WebP
            </span>
          </div>
        )}
      </button>

      {portraitPreviewUrl && (
        <p style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <TextActionButton onClick={() => portraitInputRef.current?.click()}>
            Choose a different photo
          </TextActionButton>
        </p>
      )}

      {error && (
        <p
          style={{
            textAlign: 'center',
            color: '#B5887F',
            fontStyle: 'italic',
            marginBottom: '1.25rem',
            fontFamily: 'Cormorant Garamond, Georgia, serif',
          }}
        >
          {error}
        </p>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <OracleButton onClick={onBack} variant="ghost">
          Back
        </OracleButton>
        <OracleButton onClick={onGenerate}>Generate My Oracle Card</OracleButton>
      </div>
    </div>
  )
}
