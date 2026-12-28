/**
 * Single source of truth for values that change between releases.
 */
export const CONFIG = {
  /** GitHub repository for the desktop app. All outbound links derive from it. */
  repoUrl: 'https://github.com/Dangalcan/shoal',

  /**
   * Published version of the desktop app. The page only describes what this
   * version does: text and screenshots of a later one are behind has().
   */
  appVersion: '0.10.0',

  /** Day the next stable release is published, shown while STABLE_RELEASED is false. */
  stableReleaseDate: '2 November 2026',

  /** Public URL of this site (canonical link and Open Graph tags). */
  siteUrl: 'https://shoal.dangalcan.com/',

  /**
   * Proves to Google Search Console who owns the site. The same code is in a
   * TXT record of dangalcan.com, which is the one Google used.
   */
  googleVerification: 'HCFJhW9G117d4egzLhlF0Lp9gL8hpXBUx0oNoEDHXdU',

  /** Home page title, also used for Open Graph and Twitter cards. */
  siteTitle: 'Shoal · A desktop app for your Kubernetes clusters',

  /** Meta description, also used for Open Graph and Twitter cards. */
  siteDescription:
    'Create local kind and k3d clusters, browse resources, follow logs, apply manifests and forward ports from one window. Free and open source beta for Windows and Linux.',
} as const;

/**
 * True while GitHub's /releases/latest points at a stable Shoal release. Set
 * it to false for a prerelease-only period (release candidates are
 * prereleases, so /releases/latest has nothing to show): the download
 * buttons then open the releases list and the Home page says when the
 * stable version ships (stableReleaseDate).
 */
export const STABLE_RELEASED: boolean = true;

/** True when the published version already has what `version` brought. */
export function has(version: string): boolean {
  const have = CONFIG.appVersion.split('.').map(Number);
  const need = version.split('.').map(Number);
  const i = need.findIndex((part, at) => part !== have[at]);
  return i === -1 || have[i] > need[i];
}

export function ghUrl(path = ''): string {
  return CONFIG.repoUrl + path;
}

/** Latest stable release, or the releases list while there is none. */
export function releasesUrl(): string {
  return ghUrl(STABLE_RELEASED ? '/releases/latest' : '/releases');
}

/** One file of the published release, or the releases list while there is none. */
export function assetUrl(name: string): string {
  return STABLE_RELEASED ? ghUrl(`/releases/download/v${CONFIG.appVersion}/${name}`) : releasesUrl();
}

/** Plugin developer guide in the app repository. */
export function docsUrl(): string {
  return ghUrl('/blob/master/docs/PLUGINS_GUIDE.md');
}
