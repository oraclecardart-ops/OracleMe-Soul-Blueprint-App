export function stripDataUrl(dataUrl: string): string {
  const match = dataUrl.match(/^data:image\/[a-z+]+;base64,(.+)$/i)
  return match ? match[1] : dataUrl
}
