import { Fragment, type PropsWithChildren, type ReactNode } from 'react';

import { Edge } from '@/components/chart';
import { Fish, FishSymbol, Mark } from '@/components/fish';
import { ghUrl } from '@/config';
import { GUIDES } from '@/guides';
import { publicUrl, url } from '@/lib/asset';

/**
 * Header, sections and footer around every page. A guide ends with the list of
 * the others, so its footer leaves them out.
 */
export function Page({ guide = false, children }: PropsWithChildren<{ guide?: boolean }>) {
  return (
    <>
      <FishSymbol />
      <a className="skip" href="#main">
        Skip to the content
      </a>
      <header className="top">
        <a className="brand" href={publicUrl('/')}>
          <Mark />
          Shoal
        </a>
        <nav aria-label="Site">
          <a className="roomy" href="#guides">
            Guides
          </a>
          <a href={publicUrl('/developers')}>Plugins</a>
          <a href={ghUrl()}>GitHub</a>
          <a href={publicUrl('/#download')}>Download</a>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="foot">
        <div className="wrap">
          {guide ? null : (
            <nav className="guides" id="guides" aria-labelledby="guides-title">
              <h2 id="guides-title">Guides</h2>
              <ul>
                {GUIDES.map(({ path, name, about }) => (
                  <li key={path}>
                    <a href={publicUrl(path)}>{name}</a>
                    <p>{about}</p>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <p>
            © 2026 Daniel Galván Cancio and the Shoal contributors. Shoal is free software under the
            LGPL-3.0-or-later.
          </p>
          <p className="links">
            <a href={ghUrl()}>Source code</a>
            <a href={ghUrl('/issues')}>Report a problem</a>
            <a href={ghUrl('/blob/master/docs/USER_GUIDE.md')}>User guide</a>
            <a href={ghUrl('/blob/master/CHANGELOG.md')}>Changelog</a>
            <a href={ghUrl('/blob/master/PRIVACY.md')}>Privacy</a>
          </p>
          <p className="legal">
            Kubernetes is a registered trademark of The Linux Foundation. Shoal is an independent
            project and is not affiliated with or endorsed by The Linux Foundation or the Cloud
            Native Computing Foundation.
          </p>
        </div>
      </footer>
      <label className="still">
        <input type="checkbox" id="still" />
        <Fish />
        <span className="off">Pause the fish</span>
        <span className="on">Let them swim</span>
      </label>
      <Fish className="gold diver" />
    </>
  );
}

/** One band of the page. Each level is deeper water than the one above it. */
export function Depth({
  level,
  id,
  className = '',
  children,
}: PropsWithChildren<{ level: number | 'sand'; id?: string; className?: string }>) {
  return (
    <section id={id} className={`depth d-${level} ${className}`}>
      <Edge seed={level === 'sand' ? 42 : level} />
      {children}
    </section>
  );
}

/** Link that looks like a button. One that leaves the site opens a new tab. */
export function Button({
  href,
  quiet = false,
  children,
}: PropsWithChildren<{ href: string; quiet?: boolean }>) {
  return (
    <a
      className={quiet ? 'button quiet' : 'button'}
      href={href}
      {...(/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {quiet ? null : <Fish className="gold" />}
      {children}
    </a>
  );
}

/** A real screenshot in the frame of a window. */
export function Shot({
  image,
  dark,
  alt,
  eager = false,
}: {
  image: unknown;
  /** The same screen in the app's dark theme, for readers who use one. */
  dark?: unknown;
  alt: string;
  eager?: boolean;
}) {
  return (
    <figure className="window">
      <picture>
        {dark ? <source srcSet={url(dark)} media="(prefers-color-scheme: dark)" /> : null}
        <img src={url(image)} alt={alt} width={1600} height={900} loading={eager ? 'eager' : 'lazy'} />
      </picture>
    </figure>
  );
}

/**
 * A silent recording of the app. Without script, or with reduced motion, it
 * stays on its poster, so the poster has to make sense on its own.
 */
export function Clip({
  video,
  poster,
  label,
  height = 700,
}: {
  video: unknown;
  poster: unknown;
  label: string;
  height?: number;
}) {
  return (
    <figure className="window">
      <video
        src={url(video)}
        poster={url(poster)}
        aria-label={label}
        width={1120}
        height={height}
        preload="none"
        muted
        loop
        playsInline
      />
    </figure>
  );
}

/** A command with a button that copies it. The script shows the button. */
export function Command({ children }: { children: string }) {
  return (
    <div className="command">
      <code>
        {children.split(' ').map((word, i) => (
          <Fragment key={i}>
            {i ? ' ' : null}
            <span>{word}</span>
          </Fragment>
        ))}
      </code>
      <button type="button" data-copy={children} hidden>
        Copy
      </button>
    </div>
  );
}

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="note">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

