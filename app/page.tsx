'use client'

import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import {
  listSessions,
  saveSession,
  deleteSession,
  type SavedSession,
} from '@/lib/sessions-storage'
import { ClientPortraitStep } from '@/app/components/ClientPortraitStep'
import { PractitionerDashboard } from '@/app/components/PractitionerDashboard'
import { QuestionFlow } from '@/app/components/QuestionFlow'
import { SessionResults } from '@/app/components/SessionResults'
import { LoadingOracle } from '@/app/components/ui'
import { PRACTITIONER_QUESTIONS } from '@/lib/questions'
import { buildOraclePortraitPrompt } from '@/lib/oracle-portrait-prompt'

type Stage = 'home' | 'dashboard' | 'portrait' | 'questions' | 'generating' | 'results'

const GENERATING_MESSAGES = [
  'Weaving the intuitive reflection…',
  'Preparing the oracle portrait prompt…',
  'Crafting card guidance…',
  'Almost ready for your portrait prompt…',
]

function newSessionId() {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

type HomePageProps = {
  contributorEmail: string
  contributorAccessCode: string
  loginError: string
  loginLoading: boolean
  onContributorEmailChange: (value: string) => void
  onContributorAccessCodeChange: (value: string) => void
  onContributorLogin: () => void
}

function HomePage({
  contributorEmail,
  contributorAccessCode,
  loginError,
  loginLoading,
  onContributorEmailChange,
  onContributorAccessCodeChange,
  onContributorLogin,
}: HomePageProps) {
  return (
    <section style={homeShellStyle}>
      <div style={homeGlowOneStyle} />
      <div style={homeGlowTwoStyle} />

      <div style={homeNavStyle}>
        <div style={logoLockupStyle}>
          <div style={logoMarkStyle}>OM</div>
          <div>
            <p style={brandKickerStyle}>OracleMe</p>
            <p style={brandNameStyle}>Soul Blueprint</p>
          </div>
        </div>
      </div>

      <div style={homeGridStyle}>
        <div style={heroCopyStyle}>
          <div style={heroLogoSealStyle}>OracleMe</div>
          <p style={eyebrowStyle}>Mystical portrait readings for modern practitioners</p>
          <h1 style={heroTitleStyle}>Turn a client&apos;s story into an oracle portrait experience.</h1>
          <p style={heroTextStyle}>
            A luminous session tool for expos, circles and intuitive practitioners. Capture the client&apos;s
            portrait, guide them through ten soul questions, then prepare reflection copy, guidance and
            a ready-to-copy oracle portrait prompt.
          </p>
          <div style={featureRowStyle}>
            <span style={featurePillStyle}>AI oracle reflection</span>
            <span style={featurePillStyle}>Portrait prompt</span>
            <span style={featurePillStyle}>Practitioner dashboard</span>
          </div>
        </div>

        <div style={loginCardStyle}>
          <p style={loginKickerStyle}>Contributor Login</p>
          <h2 style={loginTitleStyle}>Enter the practitioner studio</h2>
          <p style={loginTextStyle}>
            Contributors can open the private dashboard, create client sessions and access saved readings
            on this device.
          </p>

          <label style={homeLabelStyle}>
            Contributor email
            <input
              value={contributorEmail}
              onChange={e => onContributorEmailChange(e.target.value)}
              placeholder="you@oracleme.com"
              type="email"
              style={homeInputStyle}
            />
          </label>

          <label style={homeLabelStyle}>
            Access code
            <input
              value={contributorAccessCode}
              onChange={e => onContributorAccessCodeChange(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') onContributorLogin()
              }}
              placeholder="Enter contributor code"
              type="password"
              style={homeInputStyle}
            />
          </label>

          {loginError && <p style={homeErrorStyle}>{loginError}</p>}

          <button type="button" onClick={onContributorLogin} disabled={loginLoading} style={loginButtonStyle}>
            {loginLoading ? 'Opening studio...' : 'Open Contributor Studio'}
          </button>

          <p style={loginNoteStyle}>Local testing access code: oracleme</p>
        </div>
      </div>
    </section>
  )
}

export default function PractitionerApp() {
  const [stage, setStage] = useState<Stage>('home')
  const [contributorEmail, setContributorEmail] = useState('')
  const [contributorAccessCode, setContributorAccessCode] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [sessions, setSessions] = useState<SavedSession[]>([])
  const [sessionsLoading, setSessionsLoading] = useState(true)

  const [firstName, setFirstName] = useState('')
  const [emailAddress, setEmailAddress] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [consentedToSave, setConsentedToSave] = useState(false)

  const [answers, setAnswers] = useState<string[]>(Array(PRACTITIONER_QUESTIONS.length).fill(''))
  const [currentQ, setCurrentQ] = useState(0)
  const [currentInput, setCurrentInput] = useState('')
  const [error, setError] = useState('')

  const [reflection, setReflection] = useState('')
  const [cardTitle, setCardTitle] = useState('')
  const [backTitle, setBackTitle] = useState('')
  const [frontPhrase, setFrontPhrase] = useState('')
  const [cardMessage, setCardMessage] = useState('')
  const [oraclePortraitPrompt, setOraclePortraitPrompt] = useState('')

  const refreshSessions = useCallback(async () => {
    setSessionsLoading(true)
    try {
      const rows = await listSessions()
      setSessions(rows)
    } catch {
      setSessions([])
    } finally {
      setSessionsLoading(false)
    }
  }, [])

  useEffect(() => {
    const savedEmail = window.sessionStorage.getItem('oracleme-contributor-email')
    if (savedEmail) {
      setContributorEmail(savedEmail)
      setStage('dashboard')
    }
    refreshSessions()
  }, [refreshSessions])

  const resetSessionState = () => {
    setFirstName('')
    setEmailAddress('')
    setMobileNumber('')
    setConsentedToSave(false)
    setAnswers(Array(PRACTITIONER_QUESTIONS.length).fill(''))
    setCurrentQ(0)
    setCurrentInput('')
    setReflection('')
    setCardTitle('')
    setBackTitle('')
    setFrontPhrase('')
    setCardMessage('')
    setOraclePortraitPrompt('')
    setError('')
  }

  const handleNewSession = () => {
    resetSessionState()
    setStage('portrait')
  }

  const handleContributorLogin = async () => {
    setLoginLoading(true)
    setLoginError('')
    try {
      const res = await fetch('/api/contributor-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: contributorEmail,
          accessCode: contributorAccessCode,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Contributor login failed.')
      }
      window.sessionStorage.setItem('oracleme-contributor-email', data.contributorEmail || contributorEmail.trim())
      setContributorAccessCode('')
      setStage('dashboard')
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Contributor login failed.')
    } finally {
      setLoginLoading(false)
    }
  }

  const handlePortraitContinue = () => {
    if (!firstName.trim()) {
      setError('Enter the client first name to continue.')
      return
    }
    if (!emailAddress.trim()) {
      setError('Enter the client email address to continue.')
      return
    }
    if (!mobileNumber.trim()) {
      setError('Enter the client mobile number to continue.')
      return
    }
    if (!consentedToSave) {
      setError('Consent is required before saving client details.')
      return
    }
    setError('')
    setCurrentQ(0)
    setCurrentInput(answers[0] || '')
    setStage('questions')
  }

  const handleQuestionContinue = async () => {
    if (!currentInput.trim()) {
      setError('Enter a note from the client (even briefly).')
      return
    }
    setError('')
    const updated = [...answers]
    updated[currentQ] = currentInput.trim()
    setAnswers(updated)

    if (currentQ < PRACTITIONER_QUESTIONS.length - 1) {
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

      const title = reflectionData.cardTitle as string
      const generatedBackTitle = (reflectionData.backTitle as string) || title
      const phrase = reflectionData.frontPhrase as string
      const refl = reflectionData.reflection as string
      const soulSymbols = reflectionData.soulSymbols as string

      const portraitPrompt = buildOraclePortraitPrompt(updated)
      const msgRes = await fetch('/api/card-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: updated, cardTitle: title, backTitle: generatedBackTitle }),
      })
      const msgData = await msgRes.json()

      if (!msgRes.ok) throw new Error(msgData.error || 'Card message generation failed.')

      setReflection(refl)
      setCardTitle(title)
      setBackTitle(generatedBackTitle)
      setFrontPhrase(phrase)
      setCardMessage(msgData.message)
      setOraclePortraitPrompt(portraitPrompt)

      const session: SavedSession = {
        id: newSessionId(),
        createdAt: Date.now(),
        clientName: firstName.trim() || 'Client',
        clientFirstName: firstName.trim(),
        emailAddress: emailAddress.trim(),
        mobileNumber: mobileNumber.trim(),
        consentedToSave,
        cardTitle: title,
        backTitle: generatedBackTitle,
        frontPhrase: phrase,
        reflection: refl,
        cardMessage: msgData.message,
        soulSymbols,
        answers: updated,
        oraclePortraitPrompt: portraitPrompt,
      }

      await saveSession(session)
      await refreshSessions()
      setStage('results')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed. Please try again.')
      setStage('questions')
      setCurrentQ(PRACTITIONER_QUESTIONS.length - 1)
      setCurrentInput(updated[PRACTITIONER_QUESTIONS.length - 1])
    }
  }

  const handleQuestionBack = () => {
    if (currentQ > 0) {
      const updated = [...answers]
      updated[currentQ] = currentInput
      setAnswers(updated)
      const prev = currentQ - 1
      setCurrentQ(prev)
      setCurrentInput(updated[prev])
      setError('')
    } else {
      setStage('portrait')
    }
  }

  const handleOpenSession = (session: SavedSession) => {
    setFirstName(session.clientFirstName || session.clientName)
    setEmailAddress(session.emailAddress || '')
    setMobileNumber(session.mobileNumber || '')
    setConsentedToSave(Boolean(session.consentedToSave))
    setAnswers(session.answers)
    setReflection(session.reflection)
    setCardTitle(session.cardTitle)
    setBackTitle(session.backTitle || session.cardTitle)
    setFrontPhrase(session.frontPhrase)
    setCardMessage(session.cardMessage)
    setOraclePortraitPrompt(session.oraclePortraitPrompt || buildOraclePortraitPrompt(session.answers))
    setStage('results')
  }

  const handleDeleteSession = async (id: string) => {
    await deleteSession(id)
    await refreshSessions()
  }

  const handleUpdateSession = async (session: SavedSession) => {
    await saveSession(session)
    await refreshSessions()
  }

  return (
    <main style={{ minHeight: '100vh', position: 'relative' }}>
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              stage === 'home'
                ? 'transparent'
                : 'radial-gradient(circle at 12% 10%, rgba(214,176,93,0.16), transparent 28%), radial-gradient(circle at 85% 18%, rgba(111,78,55,0.22), transparent 30%), linear-gradient(135deg, #050505 0%, #10100E 54%, #1A1712 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '10%',
            right: '5%',
            width: 280,
            height: 280,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(245,207,126,0.12) 0%, transparent 70%)',
            animation: 'float1 14s ease-in-out infinite',
          }}
        />
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {stage === 'home' && (
          <HomePage
            contributorEmail={contributorEmail}
            contributorAccessCode={contributorAccessCode}
            loginError={loginError}
            loginLoading={loginLoading}
            onContributorEmailChange={value => {
              setContributorEmail(value)
              setLoginError('')
            }}
            onContributorAccessCodeChange={value => {
              setContributorAccessCode(value)
              setLoginError('')
            }}
            onContributorLogin={handleContributorLogin}
          />
        )}

        {stage === 'dashboard' && (
          <PractitionerDashboard
            sessions={sessions}
            loading={sessionsLoading}
            onNewSession={handleNewSession}
            onOpenSession={handleOpenSession}
            onUpdateSession={handleUpdateSession}
            onDeleteSession={handleDeleteSession}
          />
        )}

        {stage === 'portrait' && (
          <ClientPortraitStep
            firstName={firstName}
            emailAddress={emailAddress}
            mobileNumber={mobileNumber}
            consentedToSave={consentedToSave}
            onFirstNameChange={setFirstName}
            onEmailAddressChange={setEmailAddress}
            onMobileNumberChange={setMobileNumber}
            onConsentedToSaveChange={setConsentedToSave}
            error={error}
            onBack={() => setStage('dashboard')}
            onContinue={handlePortraitContinue}
          />
        )}

        {stage === 'questions' && (
          <QuestionFlow
            currentQ={currentQ}
            currentInput={currentInput}
            error={error}
            onInputChange={v => {
              setCurrentInput(v)
              setError('')
            }}
            onContinue={handleQuestionContinue}
            onBack={handleQuestionBack}
          />
        )}

        {stage === 'generating' && <LoadingOracle messages={GENERATING_MESSAGES} />}

        {stage === 'results' && (
          <SessionResults
            clientName={firstName}
            cardTitle={cardTitle}
            backTitle={backTitle}
            frontPhrase={frontPhrase}
            reflection={reflection}
            cardMessage={cardMessage}
            oraclePortraitPrompt={oraclePortraitPrompt}
            onDashboard={() => {
              resetSessionState()
              setStage('dashboard')
            }}
            onNewSession={handleNewSession}
          />
        )}
      </div>
    </main>
  )
}

const homeShellStyle: CSSProperties = {
  minHeight: '100vh',
  position: 'relative',
  overflow: 'hidden',
  padding: '1.25rem clamp(1rem, 3vw, 2.5rem) 4rem',
  background:
    'radial-gradient(circle at 16% 16%, rgba(214,176,93,0.22), transparent 28%), radial-gradient(circle at 84% 18%, rgba(166,124,54,0.18), transparent 26%), radial-gradient(circle at 72% 82%, rgba(214,176,93,0.12), transparent 34%), linear-gradient(135deg, #050505 0%, #10100E 48%, #1A1712 100%)',
}

const homeGlowOneStyle: CSSProperties = {
  position: 'absolute',
  top: '18%',
  left: '8%',
  width: 220,
  height: 220,
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(245,207,126,0.28), transparent 70%)',
  filter: 'blur(14px)',
}

const homeGlowTwoStyle: CSSProperties = {
  position: 'absolute',
  right: '9%',
  bottom: '16%',
  width: 320,
  height: 320,
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(179,133,52,0.24), transparent 70%)',
  filter: 'blur(18px)',
}

const homeNavStyle: CSSProperties = {
  position: 'relative',
  zIndex: 1,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '1rem',
  maxWidth: 1180,
  margin: '0 auto',
  borderBottom: '1px solid rgba(214,176,93,0.26)',
  paddingBottom: '1rem',
}

const logoLockupStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.8rem',
}

const logoMarkStyle: CSSProperties = {
  width: 48,
  height: 48,
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
  border: '1px solid rgba(245,207,126,0.78)',
  color: '#F5CF7E',
  fontFamily: 'Cinzel, Georgia, serif',
  fontSize: '0.76rem',
  letterSpacing: '0.08em',
  background:
    'radial-gradient(circle at 35% 25%, rgba(245,207,126,0.22), transparent 34%), linear-gradient(145deg, rgba(255,255,255,0.08), rgba(0,0,0,0.18))',
  boxShadow: '0 0 34px rgba(214,176,93,0.22), inset 0 0 20px rgba(245,207,126,0.08)',
}

const brandKickerStyle: CSSProperties = {
  color: '#F5CF7E',
  fontFamily: 'Cinzel, Georgia, serif',
  letterSpacing: '0.35em',
  textTransform: 'uppercase',
  fontSize: '0.68rem',
  marginBottom: '0.2rem',
}

const brandNameStyle: CSSProperties = {
  color: '#F9F0D7',
  fontFamily: 'Cormorant Garamond, Georgia, serif',
  fontSize: '1.25rem',
  letterSpacing: '0.08em',
}

const navLinkStyle: CSSProperties = {
  color: '#F5CF7E',
  fontFamily: 'Cinzel, Georgia, serif',
  background: 'rgba(245,207,126,0.08)',
  border: '1px solid rgba(245,207,126,0.36)',
  borderRadius: 999,
  padding: '0.7rem 1rem',
  textDecoration: 'none',
  fontSize: '0.72rem',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
}

const homeGridStyle: CSSProperties = {
  position: 'relative',
  zIndex: 1,
  maxWidth: 1180,
  margin: 'clamp(3rem, 8vw, 6rem) auto 0',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
  gap: 'clamp(1.5rem, 4vw, 3.5rem)',
  alignItems: 'center',
}

const heroCopyStyle: CSSProperties = {
  color: '#F9F0D7',
  maxWidth: 690,
}

const heroLogoSealStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 132,
  height: 132,
  borderRadius: '50%',
  border: '1px solid rgba(245,207,126,0.62)',
  color: '#F5CF7E',
  fontFamily: 'Cormorant Garamond, Georgia, serif',
  fontSize: '1.7rem',
  fontStyle: 'italic',
  letterSpacing: '0.05em',
  marginBottom: '1.5rem',
  background:
    'radial-gradient(circle at 50% 38%, rgba(245,207,126,0.18), transparent 46%), rgba(255,255,255,0.025)',
  boxShadow: '0 0 70px rgba(214,176,93,0.18), inset 0 0 30px rgba(245,207,126,0.08)',
}

const eyebrowStyle: CSSProperties = {
  color: '#D6B05D',
  fontFamily: 'Cinzel, Georgia, serif',
  letterSpacing: '0.28em',
  textTransform: 'uppercase',
  fontSize: '0.72rem',
  marginBottom: '1rem',
}

const heroTitleStyle: CSSProperties = {
  fontFamily: 'Cormorant Garamond, Georgia, serif',
  fontSize: 'clamp(3.2rem, 8vw, 6.4rem)',
  lineHeight: 0.92,
  fontWeight: 300,
  marginBottom: '1.25rem',
}

const heroTextStyle: CSSProperties = {
  fontFamily: 'Cormorant Garamond, Georgia, serif',
  color: 'rgba(249,240,215,0.82)',
  fontSize: '1.25rem',
  lineHeight: 1.85,
  maxWidth: 600,
}

const featureRowStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.65rem',
  marginTop: '1.8rem',
}

const featurePillStyle: CSSProperties = {
  border: '1px solid rgba(245,207,126,0.34)',
  borderRadius: 999,
  color: '#F5CF7E',
  padding: '0.55rem 0.85rem',
  fontSize: '0.75rem',
  fontFamily: 'Inter, system-ui, sans-serif',
  background: 'rgba(245,207,126,0.07)',
}

const loginCardStyle: CSSProperties = {
  background: 'linear-gradient(145deg, rgba(20,18,14,0.94), rgba(7,7,7,0.9))',
  border: '1px solid rgba(245,207,126,0.36)',
  borderRadius: 28,
  boxShadow: '0 30px 100px rgba(0,0,0,0.55), 0 0 70px rgba(214,176,93,0.11)',
  padding: 'clamp(1.4rem, 4vw, 2.1rem)',
  backdropFilter: 'blur(18px)',
}

const loginKickerStyle: CSSProperties = {
  color: '#D6B05D',
  fontFamily: 'Cinzel, Georgia, serif',
  letterSpacing: '0.18em',
  textTransform: 'uppercase',
  fontSize: '0.7rem',
  marginBottom: '0.65rem',
}

const loginTitleStyle: CSSProperties = {
  fontFamily: 'Cormorant Garamond, Georgia, serif',
  color: '#F9F0D7',
  fontSize: '2.1rem',
  fontWeight: 300,
  marginBottom: '0.55rem',
}

const loginTextStyle: CSSProperties = {
  fontFamily: 'Inter, system-ui, sans-serif',
  color: 'rgba(249,240,215,0.72)',
  lineHeight: 1.7,
  fontSize: '0.9rem',
  marginBottom: '1.35rem',
}

const homeLabelStyle: CSSProperties = {
  display: 'block',
  fontFamily: 'Inter, system-ui, sans-serif',
  color: '#D6B05D',
  fontSize: '0.76rem',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  marginBottom: '1rem',
}

const homeInputStyle: CSSProperties = {
  display: 'block',
  width: '100%',
  marginTop: '0.45rem',
  border: '1px solid rgba(245,207,126,0.28)',
  borderRadius: 14,
  padding: '0.85rem 1rem',
  background: 'rgba(255,255,255,0.06)',
  color: '#F9F0D7',
  fontSize: '0.95rem',
  fontFamily: 'Inter, system-ui, sans-serif',
  outline: 'none',
}

const homeErrorStyle: CSSProperties = {
  color: '#F5B7A8',
  fontStyle: 'italic',
  fontSize: '0.86rem',
  marginBottom: '0.85rem',
}

const loginButtonStyle: CSSProperties = {
  width: '100%',
  border: 0,
  borderRadius: 999,
  padding: '0.9rem 1.2rem',
  color: '#090807',
  background: 'linear-gradient(135deg, #8B6828, #F5CF7E 48%, #B78A35)',
  boxShadow: '0 16px 42px rgba(214,176,93,0.24)',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  fontSize: '0.72rem',
  fontFamily: 'Inter, system-ui, sans-serif',
  cursor: 'pointer',
}

const loginNoteStyle: CSSProperties = {
  color: 'rgba(249,240,215,0.54)',
  textAlign: 'center',
  fontSize: '0.75rem',
  fontStyle: 'italic',
  marginTop: '0.9rem',
}
