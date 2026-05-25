'use client'

import { AppHeader, OracleButton } from './ui'

type Props = {
  firstName: string
  emailAddress: string
  mobileNumber: string
  consentedToSave: boolean
  onFirstNameChange: (name: string) => void
  onEmailAddressChange: (email: string) => void
  onMobileNumberChange: (mobile: string) => void
  onConsentedToSaveChange: (consented: boolean) => void
  error: string
  onBack: () => void
  onContinue: () => void
}

export function ClientPortraitStep({
  firstName,
  emailAddress,
  mobileNumber,
  consentedToSave,
  onFirstNameChange,
  onEmailAddressChange,
  onMobileNumberChange,
  onConsentedToSaveChange,
  error,
  onBack,
  onContinue,
}: Props) {
  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '1rem 1.5rem 4rem', color: '#F9F0D7' }}>
      <AppHeader subtitle="Step 1 · Client details" />

      <div
        style={{
          marginTop: '2rem',
          marginBottom: '1.5rem',
          background: 'linear-gradient(145deg, rgba(20,18,14,0.92), rgba(8,8,8,0.82))',
          border: '1px solid rgba(245,207,126,0.28)',
          borderRadius: 22,
          padding: '1.25rem',
          boxShadow: '0 24px 70px rgba(0,0,0,0.28)',
        }}
      >
        {[
          {
            label: 'First Name',
            type: 'text',
            value: firstName,
            onChange: onFirstNameChange,
            placeholder: 'e.g. Sarah',
          },
          {
            label: 'Email Address',
            type: 'email',
            value: emailAddress,
            onChange: onEmailAddressChange,
            placeholder: 'client@email.com',
          },
          {
            label: 'Mobile Number',
            type: 'tel',
            value: mobileNumber,
            onChange: onMobileNumberChange,
            placeholder: '04xx xxx xxx',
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
              placeholder={field.placeholder}
              style={{
                width: '100%',
                padding: '0.85rem 1rem',
                borderRadius: 10,
                border: '1px solid rgba(245,207,126,0.28)',
                background: 'rgba(255,255,255,0.06)',
                fontSize: '1rem',
                fontFamily: 'Inter, system-ui, sans-serif',
                color: '#F9F0D7',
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
          }}
        >
          <input
            type="checkbox"
            checked={consentedToSave}
            onChange={e => onConsentedToSaveChange(e.target.checked)}
            style={{ marginTop: 3 }}
          />
          <span>I consent to my details being saved by this practitioner.</span>
        </label>
      </div>

      <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'rgba(249,240,215,0.62)', marginBottom: '1.5rem' }}>
        The app will prepare a copy-ready portrait prompt. Add the client photo directly in ChatGPT when creating the artwork.
      </p>

      {error && (
        <p style={{ textAlign: 'center', color: '#F5B7A8', fontStyle: 'italic', marginBottom: '1rem' }}>{error}</p>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <OracleButton onClick={onBack} variant="ghost">
          Dashboard
        </OracleButton>
        <OracleButton onClick={onContinue}>Start questions →</OracleButton>
      </div>
    </div>
  )
}
