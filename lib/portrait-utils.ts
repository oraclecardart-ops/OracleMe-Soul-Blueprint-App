const MAX_EDGE = 1024
const MAX_BYTES = 3.5 * 1024 * 1024

export function stripDataUrl(dataUrl: string): string {
  const match = dataUrl.match(/^data:image\/[a-z+]+;base64,(.+)$/i)
  return match ? match[1] : dataUrl
}

export function toDataUrl(base64: string): string {
  return `data:image/png;base64,${base64}`
}

export async function compressPortraitFile(
  file: File
): Promise<{ base64: string; previewUrl: string; mimeType: string }> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not prepare your portrait.')

  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  let quality = 0.92
  let blob = await canvasToBlob(canvas, 'image/jpeg', quality)

  while (blob.size > MAX_BYTES && quality > 0.5) {
    quality -= 0.08
    blob = await canvasToBlob(canvas, 'image/jpeg', quality)
  }

  if (blob.size > MAX_BYTES) {
    throw new Error('Portrait is too large. Please use a photo under 10 MB.')
  }

  const base64 = await blobToBase64(blob)
  const previewUrl = URL.createObjectURL(blob)

  return { base64, previewUrl, mimeType: blob.type }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      blob => (blob ? resolve(blob) : reject(new Error('Could not compress portrait.'))),
      type,
      quality
    )
  })
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(stripDataUrl(result))
    }
    reader.onerror = () => reject(new Error('Could not read portrait.'))
    reader.readAsDataURL(blob)
  })
}
