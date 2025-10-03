import type { Metadata } from 'next'
import './globals.css'
import CosmicBadge from '@/components/CosmicBadge'

export const metadata: Metadata = {
  title: 'Indoor Map Editor - Веб-редактор карт помещений',
  description: 'Профессиональный редактор для создания интерактивных карт внутренних помещений',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const bucketSlug = process.env.COSMIC_BUCKET_SLUG as string

  return (
    <html lang="ru">
      <body>
        {children}
        <CosmicBadge bucketSlug={bucketSlug} />
        <script src="/dashboard-console-capture.js"></script>
      </body>
    </html>
  )
}