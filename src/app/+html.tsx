import type { PropsWithChildren } from 'react';

import { CONFIG } from '@/config';
import { publicUrl } from '@/lib/asset';
import { SITE_SCRIPT } from '@/lib/script';

const TITLE = CONFIG.siteTitle;
const DESCRIPTION = CONFIG.siteDescription;
const IMAGE = `${CONFIG.siteUrl}og.png`;

// Served from this site, so that reading about an app without telemetry does
// not tell a font host who is reading.
const FONT = publicUrl('/fonts/archivo.woff2');
const FONT_FACE = `@font-face{font-family:Archivo;src:url(${FONT}) format('woff2');font-weight:100 900;font-stretch:62% 125%;font-display:swap}`;

/**
 * Root HTML for the static web export (web.output "static"). Runs at build
 * time in Node only, so it must not use browser APIs. The <title> and the
 * canonical link come from each screen's <Head> (expo-router/head): the
 * router injects its own <title>, and a second one here would lose to it.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={DESCRIPTION} />
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#2DD4BF" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#10626C" media="(prefers-color-scheme: dark)" />
        <link rel="preload" href={FONT} as="font" type="font/woff2" crossOrigin="anonymous" />
        <style dangerouslySetInnerHTML={{ __html: FONT_FACE }} />
        <link rel="apple-touch-icon" href={`${CONFIG.siteUrl}apple-touch-icon.png`} />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Shoal" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={IMAGE} />
      </head>
      <body>
        {children}
        <script id="site-script" dangerouslySetInnerHTML={{ __html: SITE_SCRIPT }} />
      </body>
    </html>
  );
}
