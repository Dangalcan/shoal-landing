import type { PropsWithChildren, ReactNode } from 'react';

import { Fish } from '@/components/fish';
import { Button, Depth } from '@/components/page';
import { CONFIG, ghUrl } from '@/config';
import { GUIDES, type GuidePath } from '@/guides';
import { publicUrl } from '@/lib/asset';

/**
 * A file on a sheet of paper. A line of the text that starts with `>>` is
 * marked: it is the one the page talks about.
 */
export function Sheet({
  name,
  text,
  className = '',
  children,
}: PropsWithChildren<{ name: string; text: string; className?: string }>) {
  return (
    <figure className={`sheet ${className}`}>
      <figcaption>{name}</figcaption>
      <pre>
        <code>
          {text.split('\n').map((line, i, all) => {
            const end = i < all.length - 1 ? '\n' : '';
            return line.startsWith('>>') ? <mark key={i}>{line.slice(2) + end}</mark> : line + end;
          })}
        </code>
      </pre>
      {children}
    </figure>
  );
}

/** How much of a thing survives the crossing. */
export type Fate = 'same' | 'check' | 'none';

const FATES: Record<Fate, string> = {
  same: 'Carries over',
  check: 'Carries over, with something to check',
  none: 'Has no equivalent: do it by hand',
};

/** What the three fish of a <Mapping> mean. */
export function Legend({ says = FATES }: { says?: Record<Fate, string> }) {
  return (
    <ul className="legend">
      {(Object.keys(FATES) as Fate[]).map((fate) => (
        <li key={fate}>
          <Fish className={`fate ${fate}`} />
          {says[fate]}
        </li>
      ))}
    </ul>
  );
}

export type Row = [fate: Fate, from: ReactNode, to: ReactNode, note?: ReactNode];

/**
 * A table of what becomes what, with a fish that says how each one fares. A
 * table about something else gives the fish another meaning with `says`.
 */
export function Mapping({
  title,
  from,
  to,
  rows,
  says = FATES,
  className = '',
}: {
  title: string;
  from: string;
  to: string;
  rows: Row[];
  says?: Record<Fate, string>;
  className?: string;
}) {
  return (
    <table className={`mapping ${className}`}>
      <caption>{title}</caption>
      <thead>
        <tr>
          <th scope="col">{from}</th>
          <th scope="col">{to}</th>
          <th scope="col">What to know</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([fate, source, target, note], i) => (
          <tr key={i}>
            <th scope="row">
              <Fish className={`fate ${fate}`} />
              <span className="for-readers">{says[fate]}: </span>
              {source}
            </th>
            <td>{target}</td>
            <td>{note}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The sand at the end of a guide: the app, and the other guides. */
export function GuideEnd({ path, title, children }: PropsWithChildren<{ path: GuidePath; title: string }>) {
  return (
    <Depth level="sand" className="download guide-end">
      <div className="wrap split even">
        <div className="words">
          <h2>{title}</h2>
          {children}
          <div className="buttons">
            <Button href={publicUrl('/#download')}>Download {CONFIG.appVersion}</Button>
            <Button href={ghUrl()} quiet>
              Read the source
            </Button>
          </div>
          <p className="small">
            Shoal is free, open source and in public beta, for Windows 10 and 11 and for 64-bit
            Linux.
          </p>
        </div>
        <nav className="more" id="guides" aria-label="Other guides">
          <ul>
            {GUIDES.filter((guide) => guide.path !== path).map((guide) => (
              <li key={guide.path}>
                <a href={publicUrl(guide.path)}>{guide.name}</a>
                <p>{guide.about}</p>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Depth>
  );
}
