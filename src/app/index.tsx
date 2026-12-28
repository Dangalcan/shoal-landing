import { Isobaths } from '@/components/chart';
import { Fish, Mark, Shoal } from '@/components/fish';
import { Meta } from '@/components/meta';
import { Button, Clip, Command, Depth, Note, Page, Shot } from '@/components/page';
import { Pipe } from '@/components/pipe';
import { assetUrl, CONFIG, docsUrl, has, releasesUrl, STABLE_RELEASED } from '@/config';
import { publicUrl } from '@/lib/asset';
import { random } from '@/lib/random';

/** Tabs a fresh install shows, in the app's order. */
const KINDS_SHOWN = [
  'Pods', 'Deployments', 'ReplicaSets', 'Services', 'StatefulSets', 'HPAs', 'PVCs', 'Ingresses',
  'Secrets', 'Roles', 'ClusterRoles', 'ConfigMaps', 'Nodes',
];

/** Tabs the user turns on in Display Settings. */
const KINDS_HIDDEN = [
  'DaemonSets', 'EndpointSlices', 'Jobs', 'CronJobs', 'PVs', 'IngressClasses', 'NetworkPolicies',
  'ServiceAccounts', 'StorageClasses', 'VolumeSnapshots', 'VolumeSnapshotClasses', 'PDBs',
  'LimitRanges', 'ResourceQuotas', 'PriorityClasses', 'RuntimeClasses', 'Leases', 'CRDs',
  'MutatingWebhooks', 'ValidatingWebhooks', 'APIServices', 'RCs', 'Endpoints', 'Events',
  'ControllerRevisions', 'CSRs', 'FlowSchemas', 'PriorityLevelConfigs', 'RoleBindings',
  'ClusterRoleBindings', 'PodSecurityAdmission',
];

const REPLICAS = [1, 3, 5, 12, 24];

/** What a plugin can ask for. The two bundled ones ask for the first three. */
const HATCHES = [
  { name: 'kubernetes', open: true },
  { name: 'ui', open: true },
  { name: 'storage', open: true },
  { name: 'kubernetes:write', open: false },
  { name: 'secrets', open: false },
  { name: 'helm', open: false },
  ...(has('0.10.0')
    ? [
        { name: 'clipboard', open: false },
        { name: 'downloads', open: false },
      ]
    : []),
];

/** The title in lines, so that its letters can move without rewrapping it. */
const TITLE = ['A desktop', 'app for your', 'Kubernetes', 'clusters'];

function Title() {
  let n = 0;
  return (
    <h1 aria-label={TITLE.join(' ')}>
      {TITLE.map((line) => (
        <span key={line} className="line" aria-hidden="true">
          {[...line].map((letter, i) => (
            <span key={i} style={{ animationDelay: `${(n++ * 0.028).toFixed(3)}s` }}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

/** Every kind of resource, swimming past in three lanes. */
function Kinds() {
  const shown = new Set(KINDS_SHOWN);
  const lanes: string[][] = [[], [], []];
  // Shown kinds are dealt first so that every lane carries some of them.
  const hidden = [...KINDS_HIDDEN];
  const share = KINDS_HIDDEN.length / KINDS_SHOWN.length;
  KINDS_SHOWN.forEach((kind, i) => {
    lanes[i % 3].push(kind, ...hidden.splice(0, Math.round(share * (i + 1)) - Math.round(share * i)));
  });
  const length = 3600;
  return (
    <>
      <div className="kinds" aria-hidden="true">
        {lanes.map((lane, l) => {
          const width = (kind: string) => kind.length * 13 + 26;
          const gap = (length - lane.reduce((sum, kind) => sum + width(kind), 0)) / lane.length;
          let at = 0;
          return (
            <div key={l} className="lane-of-words">
              {lane.map((kind) => {
                const middle = at + width(kind) / 2;
                at += width(kind) + gap;
                return (
                  <span
                    key={kind}
                    className={shown.has(kind) ? 'shown' : undefined}
                    style={{ '--at': (middle / length).toFixed(4) } as React.CSSProperties}>
                    {kind}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="for-readers">
        On from the start: {KINDS_SHOWN.join(', ')}. In Display Settings: {KINDS_HIDDEN.join(', ')}.
      </p>
    </>
  );
}

function Replicas() {
  const next = random(3);
  const most = REPLICAS[REPLICAS.length - 1];
  return (
    <div className="replicas">
      <fieldset>
        <legend>Replicas of web</legend>
        {REPLICAS.map((n) => (
          <label key={n}>
            <input type="radio" name="replicas" id={`replicas-${n}`} defaultChecked={n === 5} />
            <span>{n}</span>
          </label>
        ))}
      </fieldset>
      <div className="school" aria-hidden="true">
        {Array.from({ length: most }, (_, i) => {
          // The first ones take the middle and the rest fill in around them.
          const ring = Math.sqrt((i + 0.4) / most);
          const angle = i * 2.39996;
          return (
            <span
              key={i}
              className="pod"
              style={
                {
                  left: `${(47 + Math.cos(angle) * ring * 41).toFixed(1)}%`,
                  top: `${(48 + Math.sin(angle) * ring * 42).toFixed(1)}%`,
                  '--i': i,
                  '--w': `${(2.6 + next() * 2).toFixed(2)}s`,
                  '--k': (0.86 + next() * 0.42).toFixed(2),
                } as React.CSSProperties
              }>
              <Fish className={i === 0 ? 'gold' : ''} />
            </span>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The app as search engines read it (schema.org). Only what is true of the
 * published version: no ratings and no numbers of users.
 */
const APP_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${CONFIG.siteUrl}#site`,
      name: 'Shoal',
      url: CONFIG.siteUrl,
      inLanguage: 'en',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${CONFIG.siteUrl}#app`,
      name: 'Shoal',
      description: CONFIG.siteDescription,
      url: CONFIG.siteUrl,
      image: `${CONFIG.siteUrl}og.png`,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Windows 10, Windows 11, Linux',
      softwareVersion: CONFIG.appVersion,
      softwareRequirements: 'kubectl',
      downloadUrl: releasesUrl(),
      releaseNotes: `${CONFIG.repoUrl}/blob/master/CHANGELOG.md`,
      license: 'https://spdx.org/licenses/LGPL-3.0-or-later.html',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
      author: { '@type': 'Person', name: 'Daniel Galván Cancio' },
      sameAs: CONFIG.repoUrl,
    },
  ],
};

function AppData() {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(APP_DATA) }} />
  );
}

export default function HomeScreen() {
  const next = has('0.10.0');
  return (
    <Page>
      <Meta title={CONFIG.siteTitle} description={CONFIG.siteDescription} />
      <AppData />

      <section className="hero depth d-0">
        <Isobaths />
        <div className="wrap">
          <div className="words">
            <Title />
            <p className="lead">
              Start a local cluster, see what runs in it, follow its logs and forward a port, all in
              one window. Shoal is free, open source and in public beta.
            </p>
            <div className="buttons">
              <Button href={STABLE_RELEASED ? '#download' : releasesUrl()}>Download {CONFIG.appVersion}</Button>
              <Button href={CONFIG.repoUrl} quiet>
                Read the source
              </Button>
            </div>
            <p className="small">For Windows 10 and 11, and for 64-bit Linux.</p>
            {STABLE_RELEASED ? null : (
              <p className="small">
                Beta {CONFIG.appVersion} ships on {CONFIG.stableReleaseDate}. Until then the download
                button opens the releases page, where the release candidates are.
              </p>
            )}
          </div>
          <div className="stage">
            <Shoal side="back" />
            <Shot
              eager
              image={require('@/assets/screenshots/cluster-details-light.webp')}
              dark={require('@/assets/screenshots/cluster-details-dark.webp')}
              alt="Shoal showing the pods of a local kind cluster, with their status, restarts and age"
            />
            <Shoal side="front" />
          </div>
        </div>
      </section>

      <Depth level={1} className="scale">
        <div className="wrap">
          <div className="words">
            <h2>Think of each pod as a fish</h2>
            <p>
              Ask for more replicas and the shoal grows. Here that is a bit of CSS you can play with.
              In the app it is the Scale button on every Deployment and StatefulSet.
            </p>
            <p className="definition">
              <dfn>shoal</dfn> A group of fish that stay together. On a nautical chart, the shallow
              part you want to know about before you get there.
            </p>
          </div>
          <Replicas />
        </div>
      </Depth>

      <Depth level={2} className="resources">
        <div className="wrap split">
          <div className="words">
            <h2>44 kinds of resource, a table for each</h2>
            <p>
              Look at one namespace or at all of them. Sort the columns, describe a resource, read
              its YAML, restart a rollout, change the replicas or delete what you no longer need.
            </p>
            <p>
              The names in bold are there when you first open a cluster. The rest wait in Display
              Settings until you want them.
            </p>
          </div>
          <Clip
            video={require('@/assets/clips/scale.mp4')}
            poster={require('@/assets/clips/scale.webp')}
            label="Recording of Shoal: scaling the web deployment from 3 to 5 replicas, then its pods"
          />
        </div>
        <Kinds />
      </Depth>

      <Depth level={3} className="live">
        <div className="wrap pair">
          <div>
            <Clip
              video={require('@/assets/clips/logs.mp4')}
              poster={require('@/assets/clips/logs.webp')}
              height={616}
              label="Recording of Shoal: the logs of a pod arriving live while a filter keeps the lines with the word orders"
            />
            <h2>Logs as they are written</h2>
            <p>
              Press Follow and the lines keep coming. Type a word and only the matching ones stay. If
              the log is not enough, the same row opens a shell in the pod.
            </p>
          </div>
          <div>
            <Clip
              video={require('@/assets/clips/terminal.mp4')}
              poster={require('@/assets/clips/terminal.webp')}
              label="Recording of Shoal: k9s running in the built-in terminal"
            />
            <h2>And a terminal, because sometimes you want one</h2>
            <p>
              PowerShell, WSL, Git Bash, Bash or Zsh, whichever you have. It is a real terminal, so
              full-screen programs work too. That is k9s in the recording.
            </p>
          </div>
        </div>
      </Depth>

      <Depth level={4} className="ports">
        <div className="wrap words">
          <h2>
            Bring a service <br />
            to localhost
          </h2>
          <p>
            Pick a pod or a service, check the two port numbers and start. One page lists the tunnels
            you have open, and Shoal tells you when one drops. They close when you quit the app.
          </p>
        </div>
        <Pipe />
      </Depth>

      <Depth level={5} className="yaml">
        <div className="wrap split flip">
          <Clip
            video={require('@/assets/clips/compose.mp4')}
            poster={require('@/assets/clips/compose.webp')}
            label="Recording of Shoal: a Docker Compose file converted into nine Kubernetes manifests"
          />
          <div className="words">
            <h2>{next ? 'Coming from Compose or Nomad?' : 'Coming from Docker Compose?'}</h2>
            <p>
              Choose the file, and kompose turns it into Kubernetes manifests that you can read one
              by one. Nothing reaches a cluster until you apply it.
            </p>
            {next ? (
              <p>
                Nomad jobs convert too, still in beta, with a list of what was left out and what to
                check by hand.
              </p>
            ) : null}
            <p>
              Before you start, see{' '}
              <a href={publicUrl('/docker-compose-to-kubernetes')}>what a Compose file becomes</a>
              {next ? (
                <>
                  {' '}
                  and <a href={publicUrl('/nomad-to-kubernetes')}>what a Nomad job becomes</a>
                </>
              ) : null}
              .
            </p>
          </div>
        </div>
        {next ? (
          <div className="wrap wide-shot">
            <Shot
              image={require('@/assets/screenshots/migrate-dark.webp')}
              alt="A Nomad job converted by Shoal, with security notes, the parts that were not converted and the assumptions made"
            />
          </div>
        ) : null}
        <div className="wrap split">
          <div className="words">
            <h2>Your manifests, in folders</h2>
            <p>
              Paste them, import them or start from one of eight examples.{' '}
              {next
                ? 'The play button applies one as written or into the namespace you choose, and a folder can go in all at once.'
                : 'The play button applies one to the cluster you are on.'}
            </p>
          </div>
          <Shot
            image={require('@/assets/screenshots/manifests-dark.webp')}
            alt="The manifest library of Shoal with one saved ConfigMap"
          />
        </div>
      </Depth>

      <Depth level={6} className="quiet-sea">
        <div className="wrap split flip">
          <div className="sonar" aria-hidden="true">
            <div className="sweep" />
            <p className="blip clusters">your clusters</p>
            <p className="blip github">github.com</p>
          </div>
          <div className="words">
            <h2>Everything Shoal talks to</h2>
            <p>
              Your clusters, and GitHub, to look for a new version and download it. That is the whole
              list. You do not sign in anywhere and nothing about you is collected.
            </p>
            <p>
              {next
                ? 'Shoal keeps a log of its own on your disk. You can read it, filter it and delete it from Settings, and it stays there unless you share it.'
                : 'Shoal keeps a log of its own on your disk. Settings opens the folder, and it stays there unless you share it.'}
            </p>
            <p className="small">
              Creating a local cluster makes kind or k3d pull its images, as it would from your
              terminal.
            </p>
          </div>
        </div>
      </Depth>

      <Depth level={7} className="plugins">
        <div className="wrap split">
          <div className="words">
            <h2>Plugins live in a tank</h2>
            <p>
              A plugin draws its pages in a sandboxed frame and reaches only what its manifest asks
              for. Two come with the app: Namespace Watcher counts and lists your namespaces, and
              Resource Monitor keeps an eye on your pods. They asked for the three hatches that are
              open.
            </p>
            <p>
              For now they are the only two an installed Shoal will load, because it refuses plugins
              that are not signed with its key. To write your own, run Shoal from source.
            </p>
            <p>
              <a href={publicUrl('/developers')}>How plugins work</a>
            </p>
          </div>
          <div className="tank" aria-hidden="true">
            <ul>
              {HATCHES.map((h) => (
                <li key={h.name} className={h.open ? 'open' : undefined}>
                  {h.name}
                </li>
              ))}
            </ul>
            <div className="water">
              <p className="resident one">
                <Fish />
                <span>Namespace Watcher</span>
              </p>
              <p className="resident two">
                <Fish className="gold" />
                <span>Resource Monitor</span>
              </p>
              <i /><i /><i /><i /><i />
            </div>
          </div>
        </div>
      </Depth>

      <Depth level={8} className="gather">
        <Mark />
      </Depth>

      <Depth level="sand" id="download" className="download">
        <div className="wrap">
          <h2>Get the beta</h2>
          <p className="lead">
            Version {CONFIG.appVersion}, for 64-bit Windows and Linux.{' '}
            <a href={releasesUrl()}>All the files are on GitHub.</a>
          </p>
          <div className="systems">
            <div>
              <h3>Windows 10 and 11</h3>
              <Button href={assetUrl(`Shoal-Setup-${CONFIG.appVersion}.exe`)}>Installer</Button>
              <p>It installs for your user and keeps itself up to date. From a terminal:</p>
              <Command>winget install Dangalcan.Shoal</Command>
              <Command>scoop bucket add shoal https://github.com/Dangalcan/scoop-shoal</Command>
              <Command>scoop install shoal</Command>
              <p>
                There is a <a href={assetUrl(`Shoal-${CONFIG.appVersion}-portable.exe`)}>portable .exe</a>{' '}
                too. It needs no install and does not update itself.
              </p>
            </div>
            <div>
              <h3>Linux</h3>
              <Button href={assetUrl('Shoal-x86_64.AppImage')}>AppImage</Button>
              <p>
                Make it executable and run it. It keeps itself up to date.
                {next ? '' : ' It needs libfuse2, which Ubuntu 24.04 calls libfuse2t64.'}
              </p>
              <Button href={assetUrl(`shoal_${CONFIG.appVersion}_amd64.deb`)}>.deb package</Button>
              <p>
                For Debian and Ubuntu, and the better choice on Ubuntu 24.04. It does not update
                itself.
              </p>
            </div>
          </div>
          <div className="notes">
            <Note title="Windows will warn you">
              <p>
                The installers are not code signed yet, so SmartScreen may say “Windows protected
                your PC”. Choose More info, then Run anyway.
              </p>
            </Note>
            <Note title="What you need installed">
              <p>
                kubectl. For local clusters, Docker and either kind or k3d. For Compose files,
                kompose.{next ? ' For Nomad job files, nomad.' : ''}
              </p>
              <p>
                <a href={publicUrl('/kind-on-windows')}>Setting up kind on Windows, step by step</a>
              </p>
            </Note>
            <Note title="Not here yet">
              <p>
                macOS, signed installers and a plugin marketplace are planned for 1.0. If you want to
                help, start with the <a href={docsUrl()}>plugin guide</a> or the{' '}
                <a href={`${CONFIG.repoUrl}/blob/master/CONTRIBUTING.md`}>contributing guide</a>.
              </p>
            </Note>
          </div>
        </div>
      </Depth>
    </Page>
  );
}
