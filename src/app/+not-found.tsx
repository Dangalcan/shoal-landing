import Head from 'expo-router/head';

import { Fish } from '@/components/fish';
import { Page } from '@/components/page';
import { publicUrl } from '@/lib/asset';

/**
 * Served as 404.html by GitHub Pages (the export script copies it), so it
 * needs a real title and a way back, unlike the router's default page.
 */
export default function NotFoundScreen() {
  return (
    <Page>
      <Head>
        <title>Page not found · Shoal</title>
      </Head>
      <section className="lost">
        <Fish className="gold" />
        <h1>Page not found</h1>
        <p>There is nothing at this address, only this one.</p>
        <p>
          <a href={publicUrl('/')}>Swim back to the home page</a>
        </p>
      </section>
    </Page>
  );
}
