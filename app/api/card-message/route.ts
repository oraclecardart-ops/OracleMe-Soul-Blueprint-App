import OpenAI from 'openai'
import { NextRequest, NextResponse } from 'next/server'
import { AUSTRALIAN_ENGLISH_RULE } from '@/lib/australian-english'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  const { answers, cardTitle, backTitle } = await req.json()

  const symbols = answers[2] || ''
  const truth = answers[5] || ''
  const declaration = answers[6] || ''
  const emotionalFrequency = answers[8] || ''
  const archetype = answers[0] || ''

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 300,
    messages: [
      {
        role: 'system',
        content: `You are Oracle Portrait Session, a mystical, empowering, grounded and premium oracle guide. ${AUSTRALIAN_ENGLISH_RULE} You never use em dashes.`,
      },
      {
        role: 'user',
        content: `Write exactly 100 words for the back of an oracle card.

Front oracle title: "${cardTitle}"
Back-of-card title: "${backTitle || cardTitle}"

Client's symbols, colours and animals: ${symbols}
Their truth: ${truth}
Their declaration: ${declaration}
Emotional frequency of the card: ${emotionalFrequency}
Their soul archetype: ${archetype}

The message must:
- Be exactly 100 words. Count carefully
- Maintain a mystical yet grounded, premium tone
- Use Australian English spelling and grammar
- Reference 1 to 3 of the client's symbols naturally, woven into the prose
- Never use the phrase "I am"
- End with a gentle, closing sentence
- Be written in second person (addressing the reader as "you")

Output only the 100-word message. No labels, titles, word count, or explanations.`,
      },
    ],
  })

  const message = response.choices[0]?.message?.content?.trim() ?? ''
  return NextResponse.json({ message })
}
