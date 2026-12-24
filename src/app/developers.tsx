import Head from 'expo-router/head';

import { Fish } from '@/components/fish';
import { Button, Depth, Page } from '@/components/page';
import { CONFIG, docsUrl, ghUrl, has } from '@/config';

const MANIFEST = `{
  "id": "my-first-plugin",
  "name": "My First Plugin",
  "version": "1.0.0",
  "description": "Shows quick stats for the active cluster",
  "author": "You",
  "main": "index.js",
  "renderer": "renderer.js",
  "permissions": ["kubernetes", "ui", "storage"],
  "license": { "type": "free", "spdx": "MIT" }
}`;

const PERMISSIONS = [
  { name: 'kubernetes', text: 'Read the cluster: resources, logs, metrics and watches.' },
  { name: 'kubernetes:write', text: 'Create, change and delete resources, apply manifests, run commands in pods.' },
  { name: 'helm', text: 'Every Helm call.' },
  { name: 'secrets', text: 'The data inside Secrets, which otherwise arrive without it.' },
  { name: 'ui', text: 'Sidebar entries, pages, notifications, modals and external links.' },
  { name: 'storage', text: 'Data the plugin keeps between runs.' },
  ...(has('0.10.0')
    ? [
        { name: 'clipboard', text: 'Write to the clipboard. Never read it.' },
        { name: 'downloads', text: 'Save a file the plugin made, where the user chooses.' },
      ]
    : []),
];

export default function DevelopersScreen() {
  return (
    <Page>
      <Head>
        <title>Plugin developers · Shoal</title>
        <link rel="canonical" href={`${CONFIG.siteUrl}developers`} />
        <meta property="og:url" content={`${CONFIG.siteUrl}developers`} />
      </Head>

      <section className="depth d-0 guide-top">
        <div className="wrap split">
          <div className="words">
            <h1>Write a plugin for Shoal</h1>
            <p className="lead">
              A plugin is a folder with a manifest and some JavaScript. It can add pages, dashboard
              widgets, sidebar entries, modals and actions on resources.
            </p>
            <div className="buttons">
              <Button href={docsUrl()}>Plugin guide</Button>
              <Button href={ghUrl('/tree/master/plugins')} quiet>
                The two bundled ones
              </Button>
            </div>
          </div>
          <figure className="sheet">
            <figcaption>plugin.json</figcaption>
            <pre>
              <code>{MANIFEST}</code>
            </pre>
            <Fish className="gold" />
          </figure>
        </div>
      </section>

      <Depth level={3}>
        <div className="wrap">
          <div className="words">
            <h2>It gets what it asks for, and nothing else</h2>
            <p>
              These are all the permissions there are. A manifest that names any other, such as
              filesystem or network, is rejected.
            </p>
          </div>
          <dl className="permissions">
            {PERMISSIONS.map((p) => (
              <div key={p.name}>
                <dt>{p.name}</dt>
                <dd>{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Depth>

      <Depth level={5}>
        <div className="wrap split even">
          <div className="words">
            <h2>Two halves</h2>
            <p>
              The Node half talks to the cluster through a context that checks every call against
              the manifest. The other half is React, and it draws in a sandboxed frame.
            </p>
            <p>
              A plugin you load yourself runs its Node code in a process of its own. Declare
              settings in the manifest and Shoal draws the form for them.
            </p>
          </div>
          <div className="words">
            <h2>Run Shoal from source</h2>
            <p>
              Only development builds load unsigned plugins. Clone the repository, start it with{' '}
              <code>npm run dev</code>, then choose Load Unpacked Plugin or put your folder in the
              plugins directory.
            </p>
            <p>
              An installed Shoal refuses plugins that are not signed with its key, so you cannot
              share yours with other people yet. Signing for third parties and a marketplace are
              planned for 1.0.
            </p>
            <p>
              <a href={ghUrl('/blob/master/CONTRIBUTING.md')}>Contributing guide</a>
            </p>
          </div>
        </div>
      </Depth>
    </Page>
  );
}
