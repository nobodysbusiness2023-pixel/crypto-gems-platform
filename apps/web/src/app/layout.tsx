import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import TawkToChat from '@/components/TawkToChat'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'TCCMI - Trading Command Center Market Intelligence',
  description: 'Advanced cryptocurrency market intelligence and real-time trading analytics',
  icons: {
    icon: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <Providers>
          {children}
          <TawkToChat />
        </Providers>
      </body>
    </html>
  )
}
