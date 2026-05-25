import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'OracleMe Soul Blueprint · Practitioner',
  description: 'Live expo tool for practitioners, oracle portraits, reflections, and Canva-ready downloads.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
