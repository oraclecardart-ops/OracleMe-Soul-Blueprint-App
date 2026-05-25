export function buildOraclePortraitPrompt(answers: string[]) {
  const archetype = answers[0] || 'a luminous oracle archetype'
  const environment = answers[1] || 'a mystical, symbolic world'
  const coloursAndSymbols = answers[2] || 'golden light, sacred symbols and subtle natural elements'
  const soulStory = answers[3] || 'a meaningful transformation'
  const gift = answers[4] || 'inner strength and intuitive wisdom'
  const truth = answers[5] || 'a grounded soul truth'
  const declaration = answers[6] || 'I am who I came here to become'
  const message = answers[7] || 'trust the path of becoming'
  const emotionalFrequency = answers[8] || 'empowered, peaceful, seen and spiritually held'
  const backTitle = answers[9] || 'A poetic soul story'

  return `Using the uploaded image as the exact facial reference, maintain the client's exact facial features, bone structure, facial proportions, and recognisable likeness. Do not alter identity. Do not change facial features, bone structure, facial proportions, or likeness. The final image must feel like the SAME person transformed into an oracle archetype, not a new fantasy character inspired by them.

Create a premium OracleME oracle portrait in portrait orientation, with a luxury mystical editorial aesthetic. The uploaded image must remain the dominant facial reference. Preserve the face shape, eyes, nose, mouth, smile, skin tone, ethnicity, age appearance, expression, jawline, cheekbones, and overall recognisable appearance.

Transform only the styling, clothing, atmosphere, lighting, mystical environment, symbolism, colours, accessories, and oracle-card mood.

Creative direction:
- Archetype energy: ${archetype}
- Environment/world: ${environment}
- Colours and symbols: ${coloursAndSymbols}
- Emotional frequency: ${emotionalFrequency}
- Lighting style: soft cinematic golden light, clear facial visibility, no heavy shadows over the face
- Wardrobe styling: elegant oracle-inspired wardrobe that reflects ${archetype}, refined, premium, mystical, and wearable
- Mystical atmosphere: subtle spiritual atmosphere inspired by the client's soul story (${soulStory}), awakened gift (${gift}), truth statement (${truth}), declaration (${declaration}), and message to others (${message})
- Oracle card aesthetic direction: luxury black, cream, bronze, mocha and gold palette, fantasy realism, refined spiritual symbolism, editorial oracle guidebook feeling, beautiful depth, no muddy painterly blur, no generic fantasy face
- Back title inspiration: ${backTitle}

Important restrictions:
- Do not change facial features, bone structure, facial proportions, or likeness
- Do not alter identity
- Do not make the person look younger, older, slimmer, more generic, or like a different fantasy character
- Do not replace the client's face with an idealised fantasy face
- Do not add text, titles, letters, logos, watermarks, runes, glyphs, or writing-like marks to the image
- Keep the face clear, recognisable, and suitable for a polished oracle portrait

The finished result should be artwork only. Titles and words will be added later in Canva.`
}
