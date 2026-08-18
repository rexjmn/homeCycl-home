import type { Metadata } from 'next'
import { Bodoni_Moda, Jost } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'

const bodoniModa = Bodoni_Moda({
  variable: '--font-heading',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const jost = Jost({
  variable: '--font-body',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: "HomeCycl'Home — Réparation vélo à domicile · Lyon",
  description:
    "LeCycleLyonnais, 68 ans d'expérience. Réparation et entretien de vélos classiques et électriques (VAE) à domicile à Lyon. Prenez RDV en ligne.",
  keywords: ['réparation vélo', 'entretien vélo à domicile', 'VAE Lyon', 'LeCycleLyonnais'],
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className="scroll-smooth">
      <body
        className={`${bodoniModa.variable} ${jost.variable} antialiased bg-[#0a0a0a] text-white`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}