import type { SavedSession } from './sessions-storage'

export function buildSessionTextExport(session: {
  clientName: string
  cardTitle: string
  backTitle?: string
  frontPhrase: string
  reflection: string
  cardMessage: string
  soulSymbols?: string
  oraclePortraitPrompt?: string
}): string {
  const name = session.clientName.trim() || 'Client'
  return [
    `OracleMe Soul Blueprint: ${name}`,
    '',
    '── CARD TITLE (max 3 words) ──',
    session.cardTitle,
    '',
    '── FRONT PHRASE (max 15 words) ──',
    session.frontPhrase,
    '',
    '── BACK TITLE ──',
    session.backTitle || session.cardTitle,
    '',
    '── CARD BACK MESSAGE (100 words) ──',
    session.cardMessage,
    '',
    '── INTUITIVE REFLECTION ──',
    session.reflection,
    '',
    '── SOUL SYMBOLS ──',
    session.soulSymbols || '',
    '',
    '── ORACLE PORTRAIT PROMPT ──',
    session.oraclePortraitPrompt || 'No oracle portrait prompt saved for this session.',
    '',
  ].join('\n')
}

export function sessionTextFilename(clientName: string, cardTitle: string): string {
  const slug = (cardTitle || clientName || 'session')
    .replace(/[^a-z0-9]+/gi, '-')
    .toLowerCase()
    .slice(0, 40)
  return `oracleme-${slug || 'text'}.txt`
}

export type SessionTextPayload = Pick<
  SavedSession,
  | 'clientName'
  | 'cardTitle'
  | 'backTitle'
  | 'frontPhrase'
  | 'reflection'
  | 'cardMessage'
  | 'soulSymbols'
  | 'oraclePortraitPrompt'
>
