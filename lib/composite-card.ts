import sharp from 'sharp'
import { CARD_PRINT_HEIGHT, CARD_PRINT_WIDTH } from './card-dimensions'

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (next.length <= maxChars) {
      current = next
    } else {
      if (current) lines.push(current)
      current = word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word
    }
  }
  if (current) lines.push(current)
  return lines.slice(0, 4)
}

function buildOverlaySvg(cardTitle: string, frontPhrase: string): Buffer {
  const titleLines = wrapText(cardTitle.toUpperCase(), 24)
  const phraseLines = wrapText(frontPhrase, 42)

  const titleTspans = titleLines
    .map(
      (line, i) =>
        `<tspan x="50%" dy="${i === 0 ? 0 : 38}" text-anchor="middle">${escapeXml(line)}</tspan>`
    )
    .join('')

  const phraseTspans = phraseLines
    .map(
      (line, i) =>
        `<tspan x="50%" dy="${i === 0 ? 0 : 32}" text-anchor="middle">${escapeXml(line)}</tspan>`
    )
    .join('')

  const titleY = 72 + titleLines.length * 8
  const phraseStartY = CARD_PRINT_HEIGHT - 48 - phraseLines.length * 32

  const svg = `
<svg width="${CARD_PRINT_WIDTH}" height="${CARD_PRINT_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="topFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(22,8,6,0.82)"/>
      <stop offset="100%" stop-color="rgba(22,8,6,0)"/>
    </linearGradient>
    <linearGradient id="bottomFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(22,8,6,0)"/>
      <stop offset="100%" stop-color="rgba(22,8,6,0.82)"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="${CARD_PRINT_WIDTH}" height="320" fill="url(#topFade)"/>
  <rect x="0" y="${CARD_PRINT_HEIGHT - 320}" width="${CARD_PRINT_WIDTH}" height="320" fill="url(#bottomFade)"/>
  <text
    x="50%"
    y="${titleY}"
    fill="#E8C99A"
    font-size="38"
    font-weight="600"
    letter-spacing="6"
    font-family="Georgia, 'Times New Roman', serif"
  >${titleTspans}</text>
  <text
    x="50%"
    y="${phraseStartY}"
    fill="#F0DDD5"
    font-size="30"
    font-style="italic"
    font-family="Georgia, 'Times New Roman', serif"
  >${phraseTspans}</text>
</svg>`

  return Buffer.from(svg)
}

export async function compositeOracleCard(
  imageBuffer: Buffer,
  cardTitle: string,
  frontPhrase: string
): Promise<Buffer> {
  const base = await sharp(imageBuffer)
    .resize(CARD_PRINT_WIDTH, CARD_PRINT_HEIGHT, {
      fit: 'cover',
      position: 'centre',
    })
    .png()
    .toBuffer()

  const overlay = buildOverlaySvg(cardTitle, frontPhrase)

  return sharp(base)
    .composite([{ input: overlay, top: 0, left: 0 }])
    .png({ compressionLevel: 6 })
    .toBuffer()
}
