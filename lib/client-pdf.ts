import { jsPDF } from 'jspdf'
import type { SavedSession } from './sessions-storage'

type TextAlignOptions = {
  align?: 'left' | 'center' | 'right' | 'justify'
}

function slugify(value: string) {
  return (
    value
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'oracleme-reading'
  )
}

function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  options: TextAlignOptions = {}
) {
  const lines = doc.splitTextToSize(text, maxWidth)
  doc.text(lines, x, y, options)
  return y + lines.length * lineHeight
}

function answersSafe(answers: string[] | undefined, index: number) {
  return answers?.[index]?.trim() || 'the symbols, colours and images named in the session'
}

export function clientPdfFilename(session: SavedSession) {
  const name = session.clientFirstName || session.clientName || 'client'
  return `oracleme-${slugify(name)}-${slugify(session.cardTitle)}.pdf`
}

function buildClientPdf(session: SavedSession) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 72
  const bodyWidth = 390
  const bodyX = (pageWidth - bodyWidth) / 2
  const clientName = session.clientFirstName || session.clientName || 'Beautiful Soul'

  const ink = { r: 23, g: 18, b: 13 }
  const paper = { r: 252, g: 247, b: 235 }
  const gold = { r: 214, g: 176, b: 93 }
  const bronze = { r: 139, g: 104, b: 40 }
  const mocha = { r: 111, g: 78, b: 55 }
  const softMocha = { r: 172, g: 150, b: 124 }
  let pageNumber = 0

  const setText = (colour: { r: number; g: number; b: number }) => {
    doc.setTextColor(colour.r, colour.g, colour.b)
  }

  const setDraw = (colour: { r: number; g: number; b: number }) => {
    doc.setDrawColor(colour.r, colour.g, colour.b)
  }

  const useDisplay = (size: number, style: 'normal' | 'italic' = 'italic') => {
    // jsPDF's built-in Times is used as the PDF-safe editorial serif stand-in for Cormorant Garamond.
    doc.setFont('times', style)
    doc.setFontSize(size)
  }

  const useUi = (size: number, style: 'normal' | 'bold' = 'normal') => {
    // jsPDF's built-in Helvetica is used as the PDF-safe sans stand-in for Inter.
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
  }

  const addFooter = () => {
    setDraw(gold)
    doc.setLineWidth(0.18)
    doc.line(margin, pageHeight - 64, pageWidth - margin, pageHeight - 64)
    useUi(6.4)
    setText(softMocha)
    doc.text('ORACLEME · SOUL BLUEPRINT', margin, pageHeight - 42)
    doc.text(String(pageNumber).padStart(2, '0'), pageWidth - margin, pageHeight - 42, { align: 'right' })
  }

  const addEditorialPage = () => {
    pageNumber += 1
    doc.setFillColor(paper.r, paper.g, paper.b)
    doc.rect(0, 0, pageWidth, pageHeight, 'F')
    setDraw(gold)
    doc.setLineWidth(0.24)
    doc.rect(36, 36, pageWidth - 72, pageHeight - 72)
    addFooter()
  }

  const addSectionTitle = (title: string, subtitle: string, y: number) => {
    useUi(7.2)
    setText(bronze)
    doc.text(subtitle.toUpperCase(), pageWidth / 2, y, { align: 'center' })
    y += 36
    useDisplay(32)
    setText(ink)
    doc.text(title, pageWidth / 2, y, { align: 'center' })
    y += 28
    setDraw(gold)
    doc.setLineWidth(0.55)
    doc.line(pageWidth / 2 - 46, y, pageWidth / 2 + 46, y)
    return y + 52
  }

  const ensureSpace = (y: number, needed = 110) => {
    if (y + needed <= pageHeight - 100) return y
    doc.addPage()
    addEditorialPage()
    return 110
  }

  const addBodyParagraph = (text: string, y: number) => {
    useUi(11.2)
    setText(ink)
    return addWrappedText(doc, text, bodyX, y, bodyWidth, 18.5) + 17
  }

  const reflectionParagraphs = session.reflection.split('\n\n').map(p => p.trim()).filter(Boolean)
  const soulSymbols =
    session.soulSymbols ||
    `Your symbols and colours point to the way your energy wants to be seen: ${answersSafe(session.answers, 2)}. They are not decorations, but quiet markers of memory, instinct and meaning. Let them remind you of the qualities you are ready to carry with more confidence.`

  addEditorialPage()
  useUi(7.4)
  setText(bronze)
  doc.text('ORACLEME', pageWidth / 2, 150, { align: 'center' })

  useDisplay(56)
  setText(ink)
  doc.text('Soul Blueprint', pageWidth / 2, 256, { align: 'center' })

  setDraw(gold)
  doc.setLineWidth(0.45)
  doc.line(pageWidth / 2 - 64, 378, pageWidth / 2 + 64, 378)

  useDisplay(28)
  setText(ink)
  doc.text(session.cardTitle, pageWidth / 2, 464, { align: 'center' })

  useUi(8.4)
  setText(softMocha)
  doc.text(`PREPARED FOR ${clientName.toUpperCase()}`, pageWidth / 2, 512, { align: 'center' })
  doc.text(new Date(session.createdAt).toLocaleDateString(), pageWidth / 2, 536, { align: 'center' })
  setDraw(gold)
  doc.line(pageWidth / 2 - 52, 616, pageWidth / 2 + 52, 616)

  doc.addPage()
  addEditorialPage()
  let y = addSectionTitle('Intuitive Reflection', 'The Reading', 112)

  for (let index = 0; index < reflectionParagraphs.length; index += 1) {
    const paragraph = reflectionParagraphs[index]
    y = ensureSpace(y, 125)
    if (index > 0 && index % 4 === 0) {
      setDraw(gold)
      doc.line(pageWidth / 2 - 34, y - 8, pageWidth / 2 + 34, y - 8)
      y += 26
    }
    y = addBodyParagraph(paragraph, y)
  }

  doc.addPage()
  addEditorialPage()
  y = addSectionTitle('Soul Symbols', 'The Inner Language', 132)
  y = addBodyParagraph(soulSymbols, y)
  y = ensureSpace(y, 80)
  y += 24
  setDraw(gold)
  doc.line(pageWidth / 2 - 58, y, pageWidth / 2 + 58, y)
  y += 44
  useDisplay(19)
  setText(mocha)
  doc.text('A calm record of what your soul is ready to remember.', pageWidth / 2, y, {
    align: 'center',
  })

  return doc
}

export function clientPdfBase64(session: SavedSession) {
  const doc = buildClientPdf(session)
  return doc.output('datauristring').split(',')[1]
}

export function downloadClientPdf(session: SavedSession) {
  const doc = buildClientPdf(session)
  doc.save(clientPdfFilename(session))
}
