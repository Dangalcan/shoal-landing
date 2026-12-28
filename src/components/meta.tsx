import Head from 'expo-router/head';

import { CONFIG } from '@/config';

/**
 * What search engines and link previews read of a page. Every page has its
 * own: finish-export.js fails when one is missing or repeated.
 */
export function Meta({
  title,
  description,
  path = '',
  image = 'og.png',
}: {
  title: string;
  description: string;
  /** Route without its first slash. Empty for the Home page. */
  path?: string;
  /** File of public/, 1200x630. */
  image?: string;
}) {
  const url = CONFIG.siteUrl + path;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={CONFIG.siteUrl + image} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={CONFIG.siteUrl + image} />
    </Head>
  );
}
