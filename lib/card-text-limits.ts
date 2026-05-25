export const MAX_CARD_TITLE_WORDS = 3
export const MAX_FRONT_PHRASE_WORDS = 15

export function limitToWords(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  return words.slice(0, maxWords).join(' ')
}

export function enforceCardTextLimits(cardTitle: string, frontPhrase: string) {
  return {
    cardTitle: limitToWords(cardTitle, MAX_CARD_TITLE_WORDS),
    frontPhrase: limitToWords(frontPhrase, MAX_FRONT_PHRASE_WORDS),
  }
}
