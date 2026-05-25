import OpenAI from 'openai'
import { NextRequest, NextResponse } from 'next/server'
import { AUSTRALIAN_ENGLISH_RULE } from '@/lib/australian-english'
import { enforceCardTextLimits, limitToWords } from '@/lib/card-text-limits'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

const QUESTION_LABELS = [
  'Energy Essence (soul archetype or energy)',
  'Visual World (where their higher self stands)',
  'Symbols & Colours (colours, animals, numbers, symbols)',
  'Soul Story (life experience that changed them)',
  'Power & Gift (strength awakened)',
  'Truth Statement (truth they live by now)',
  'Declaration (I am who...)',
  'Message to Others (wisdom for someone on a similar path)',
  'Emotional Frequency (how people should feel holding this card)',
  'Back Title (poetic title for their story)',
]

export async function POST(req: NextRequest) {
  const { answers } = await req.json()

  const answersText = QUESTION_LABELS.map(
    (label, i) => `${i + 1}. ${label}:\n${answers[i]}`
  ).join('\n\n')

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 3200,
    messages: [
      {
        role: 'system',
        content: `You are Oracle Portrait Session, a mystical, grounded and premium oracle guide. ${AUSTRALIAN_ENGLISH_RULE} You never use em dashes. Your writing is warm, emotionally intelligent, specific, refined and never generic.`,
      },
      {
        role: 'user',
        content: `A client has completed their OracleME Soul Blueprint session. Here are their answers to the 10 session questions:\n\n${answersText}\n\nWrite the main Intuitive Reflection at approximately 750 words. It must:\n- Be addressed directly to the client using "you" and "your"\n- Weave their archetype, visual world, symbols, soul story, awakened gift, truth, declaration, message to others, emotional frequency and back title together into a cohesive reading\n- Feel personal to the client's answers, not fluffy, vague or generic\n- Use a mystical, grounded, warm, premium and emotionally intelligent tone\n- Use Australian English spelling and grammar\n- Never use em dashes\n- Use paragraph breaks for spacious reading\n- Avoid repetitive phrases and overly dramatic language\n\nFor the JSON below: cardTitle must be 3 words or fewer. backTitle must be 5 words or fewer. frontPhrase must be 15 words or fewer. soulSymbols should be approximately 150 words. The combined reading across guidance message, intuitive reflection and soul symbols should feel close to 1000 words total.\n\nAfter the reflection, output exactly this JSON block with no other text after it:\n\`\`\`json\n{\n  "cardTitle": "a poetic oracle title of at most 3 words based on their answers",\n  "backTitle": "the poetic title from their Back Title answer, refined if needed, at most 5 words",\n  "frontPhrase": "a mystical phrase of at most 15 words for the front of the oracle card",\n  "soulSymbols": "a refined Soul Symbols section interpreting the client's colours, animals, numbers, symbols, visual world and archetype in a grounded way"\n}\n\`\`\``,
      },
    ],
  })

  const content = response.choices[0]?.message?.content ?? ''

  const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/)
  let cardTitle = `${answers[0] || 'Oracle'}`
  let backTitle = answers[9] || 'Your Soul Remembers'
  let frontPhrase = 'Your truth is the light that guides you home'
  let soulSymbols = ''

  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[1])
      cardTitle = parsed.cardTitle || cardTitle
      backTitle = parsed.backTitle || backTitle
      frontPhrase = parsed.frontPhrase || frontPhrase
      soulSymbols = parsed.soulSymbols || soulSymbols
    } catch {
      // use fallbacks
    }
  }

  const reflection = content.replace(/```json[\s\S]*?```/g, '').trim()

  const limited = enforceCardTextLimits(cardTitle, frontPhrase)

  return NextResponse.json({
    reflection,
    cardTitle: limited.cardTitle,
    backTitle: limitToWords(backTitle, 5),
    frontPhrase: limited.frontPhrase,
    soulSymbols,
  })
}
