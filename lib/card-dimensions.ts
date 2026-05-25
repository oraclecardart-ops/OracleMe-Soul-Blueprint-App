/** 4" × 6" portrait card at 300 DPI (print-ready). */
export const CARD_WIDTH_IN = 4
export const CARD_HEIGHT_IN = 6
export const CARD_PRINT_DPI = 300

export const CARD_PRINT_WIDTH = CARD_WIDTH_IN * CARD_PRINT_DPI
export const CARD_PRINT_HEIGHT = CARD_HEIGHT_IN * CARD_PRINT_DPI

/** OpenAI generation size (2:3 portrait, upscaled to print dimensions). */
export const OPENAI_CARD_SIZE = '1024x1536' as const
