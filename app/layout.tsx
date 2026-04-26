// app/layout.tsx
import type { Metadata } from 'next'
import { Heebo } from 'next/font/google'
import './globals.css'

const heebo = Heebo({ subsets: ['hebrew'] })

export const metadata: Metadata = {
  title: 'מעקב בריאות',
  description: 'מעקב משקל וצעדים יומי',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className={`${heebo.className} bg-gray-50 min-h-screen`}>
        {children}
      </body>
    </html>
  )
}
