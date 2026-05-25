export type PractitionerQuestion = {
  category: string
  text: string
  hint: string
  placeholder: string
  options?: string[]
  multiSelect?: boolean
}

export const PRACTITIONER_QUESTIONS: PractitionerQuestion[] = [
  {
    category: 'Energy Essence',
    text: 'If your soul had an archetype or energy, what would it be?',
    hint: 'A warrior, mystic, healer, creator, oracle, guide, or any energy that comes through.',
    placeholder: 'Their soul archetype or energy…',
  },
  {
    category: 'Visual World',
    text: 'Where is your higher self standing? Describe the scene.',
    hint: 'Capture the setting, landscape, atmosphere, and surroundings.',
    placeholder: 'A moonlit garden, temple, forest, ocean, mountains…',
  },
  {
    category: 'Symbols & Colours',
    text: 'What colours, animals, numbers or symbols feel connected to you?',
    hint: 'Include anything that feels significant.',
    placeholder: 'Colours, animals, numbers, signs, symbols…',
  },
  {
    category: 'Soul Story',
    text: 'What life experience changed you?',
    hint: 'As much or as little as they wish to share.',
    placeholder: 'The experience that shaped or changed them…',
  },
  {
    category: 'Power & Gift',
    text: 'What strength did that awaken?',
    hint: 'The gift, power, or capacity that emerged from the experience.',
    placeholder: 'Their awakened strength…',
  },
  {
    category: 'Truth Statement',
    text: 'What truth do you live by now?',
    hint: 'The guiding truth they carry today.',
    placeholder: 'Their truth statement…',
  },
  {
    category: 'Declaration',
    text: 'Complete: I am who...',
    hint: 'Their self-declaration in their own words.',
    placeholder: 'I am who…',
  },
  {
    category: 'Message to Others',
    text: 'What would you tell someone on a similar path?',
    hint: 'Wisdom they would offer to someone walking a similar road.',
    placeholder: 'Their message to others…',
  },
  {
    category: 'Emotional Frequency',
    text: 'How should people feel holding this card?',
    hint: 'The emotional energy the finished card should transmit.',
    placeholder: 'Seen, calm, powerful, loved, protected…',
  },
  {
    category: 'Back Title',
    text: 'If your story had a poetic title, what would it be?',
    hint: 'This becomes the title for the back of the oracle card.',
    placeholder: 'A poetic title for their story…',
  },
]
