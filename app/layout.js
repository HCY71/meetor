'use client'
import './globals.scss'
import { useEffect } from 'react'

import { Providers } from "../components/Providers"

import PageContainer from '@/components/PageContainer'
import { useProgress } from '@/hooks/useProgress'

import { Analytics } from '@vercel/analytics/react'
import { initGA, logPageView } from '@/public/utils/GA'

import introConsole from '@/lib/introConsole'
import { seo } from '@/content'

// Runs before the first paint, so the homepage title and the about page open in the
// saved language instead of flashing English first. A visitor without a saved
// language gets the default, which needs no attribute.
const APPLY_SAVED_LANGUAGE = `try { document.documentElement.dataset.language = JSON.parse(localStorage.getItem('meetor_configs')).lang } catch {}`

// The title and description are set by each page. This layout runs in the browser,
// so it can't export metadata.
export default function RootLayout({ children }) {
  useProgress()

  useEffect(() => {
    initGA()
    logPageView()
  }, [])

  // FIXME: don't show intro console on dev
  // show console message
  useEffect(() => {
    setTimeout(() => {
      introConsole()
    }, 2000)
  }, [])

  return (
    <html lang="en" suppressHydrationWarning={ true }>
      <head>
        <script dangerouslySetInnerHTML={ { __html: APPLY_SAVED_LANGUAGE } } />
        { /* Browser chrome colour on mobile. The dark value matches bg.canvas
             so the address bar does not flash a lighter shade than the page */ }
        <meta name="theme-color" content="#fff" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#020408" media="(prefers-color-scheme: dark)" />

        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#000000" />
        <meta name="msapplication-TileColor" content="#000" />

        <meta property="og:title" content={ seo.shareTitle } />
        <meta property="og:description" content={ seo.shareDescription } />
        <meta property="og:image" content={ seo.openGraphImage } />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />

        <meta property="twitter:image" content={ seo.openGraphImage } />
        <meta property="twitter:image:type" content="image/png" />
        <meta property="twitter:image:width" content="1200" />
        <meta property="twitter:image:height" content="630" />

      </head>

      <body suppressHydrationWarning={ true }>
        <Providers>
          <PageContainer>
            { children }
          </PageContainer>
        </Providers>
        <Analytics />
      </body>
    </html>
  )
}
