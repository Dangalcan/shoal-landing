import type { CSSProperties, ReactNode } from 'react';

import { Fish } from '@/components/fish';
import { GuideEnd, Legend, Mapping, Sheet, type Fate, type Row } from '@/components/guide';
import { Meta } from '@/components/meta';
import { Button, Clip, Depth, Page } from '@/components/page';
import { ghUrl } from '@/config';

/**
 * Everything the page says about another app was read that day in its own
 * site, docs or repository. Read them all again before moving the date: the
 * README lists where each thing comes from.
 */
const CHECKED = '28 December 2026';

const ABOUT = `checked: ${CHECKED}
against: the site, docs and
  repository of each app
scores: none
written by: the makers of Shoal,
  one of the seven apps`;

/** What the fish of these tables mean. */
const TERMS: Record<Fate, string> = {
  same: 'Free and open source',
  check: 'Free for some people, not open source',
  none: 'No longer maintained',
};

/** The apps in the tank, in alphabetical order, and the needs each one is suggested for. */
const APPS: [name: string, needs: string[]][] = [
  ['Freelens', ['lens', 'mac']],
  ['Headlamp', ['mac', 'team', 'moving']],
  ['JET Pilot', ['mac', 'production']],
  ['k9s', ['terminal', 'production']],
  ['Podman Desktop', ['local']],
  ['Rancher Desktop', ['local']],
  ['Shoal', ['local', 'moving']],
];

const NEEDS: { id: string; label: string; start: string; why: ReactNode }[] = [
  {
    id: 'lens',
    label: 'Lens as it was',
    start: 'Freelens',
    why: 'It carries on from the open source version of Lens, so you will know your way around. Many of the extensions made for OpenLens have been converted to it.',
  },
  {
    id: 'mac',
    label: 'an app for my Mac',
    start: 'Freelens, Headlamp or JET Pilot',
    why: 'All three have builds for Apple silicon and for Intel. Install JET Pilot with Homebrew: Apple has not notarized it, and macOS stops the one you download. Shoal has nothing for macOS to download.',
  },
  {
    id: 'terminal',
    label: 'to stay in the terminal',
    start: 'k9s',
    why: 'Pods, logs, metrics and port forwards, all from the keyboard. It also works where there is no desktop, over SSH for example.',
  },
  {
    id: 'team',
    label: 'a page for my team',
    start: 'Headlamp',
    why: 'It is a desktop app, and it can also run inside the cluster and open in a browser. Each person sees the buttons their permissions allow.',
  },
  {
    id: 'production',
    label: 'care with production',
    start: 'JET Pilot or k9s',
    why: (
      <>
        JET Pilot can make a cluster read-only, or ask you to type a name before it deletes anything.
        k9s turns off every command that changes the cluster when you start it with{' '}
        <code>k9s --readonly</code>.
      </>
    ),
  },
  {
    id: 'local',
    label: 'a cluster on my computer',
    start: 'Podman Desktop, Rancher Desktop or Shoal',
    why: 'Rancher Desktop brings its own, k3s. Podman Desktop makes them with kind or Minikube, through extensions. Shoal makes them with kind or k3d, on the Docker you have.',
  },
  {
    id: 'moving',
    label: 'to leave Compose or Nomad',
    start: 'Shoal or Headlamp',
    why: 'Shoal converts Compose files with kompose and, in beta, Nomad jobs, and you read the result before you apply it. Headlamp has a plugin that runs kompose inside the cluster.',
  },
];

const site = (href: string, name: string) => <a href={href}>{name}</a>;

const OPEN: Row[] = [
  [
    'same',
    site('https://freelens.app/', 'Freelens'),
    <>{site('https://github.com/freelensapp/freelens', 'MIT')}. Windows, macOS and Linux</>,
    'A fork of the open source version of Lens, so the closest to the one you remember. It has extensions and pages for Helm charts and releases, and brings its own kubectl.',
  ],
  [
    'same',
    site('https://headlamp.dev/', 'Headlamp'),
    <>{site('https://github.com/kubernetes-sigs/headlamp', 'Apache 2.0')}. Windows, macOS and Linux, or inside the cluster</>,
    'Part of the Kubernetes project itself. It grows with plugins, and the desktop app comes with the ones for Helm charts and for Prometheus. Its Windows build is not signed for now, so Windows warns you.',
  ],
  [
    'same',
    site('https://www.jet-pilot.app/', 'JET Pilot'),
    <>{site('https://github.com/unxsist/jet-pilot', 'MIT')}. Windows, macOS and Linux</>,
    'A lot in one window: several clusters at once, Helm, Flux and Argo CD, charts of what each thing uses, a map of how they relate. It is not signed for Windows or notarized for macOS, so both can warn you.',
  ],
  [
    'same',
    site('https://k9scli.io/', 'k9s'),
    <>{site('https://github.com/derailed/k9s', 'Apache 2.0')}. Windows, macOS and Linux, in a terminal</>,
    'Not a desktop app, but it would be odd to leave it out. You move with the keyboard, follow resources live and add commands of your own. The keys take some learning.',
  ],
  [
    'same',
    site('https://podman-desktop.io/', 'Podman Desktop'),
    <>{site('https://github.com/podman-desktop/podman-desktop', 'Apache 2.0')}. Windows, macOS and Linux</>,
    'Containers first, like Docker Desktop. It also shows and edits what is in the cluster you choose: deployments, pods, services, ingresses, jobs and more.',
  ],
  [
    'same',
    site('https://rancherdesktop.io/', 'Rancher Desktop'),
    <>{site('https://github.com/rancher-sandbox/rancher-desktop', 'Apache 2.0')}. Windows, macOS and Linux</>,
    'Everything for local work in one install: containers, a k3s cluster of the version you pick, kubectl, helm and a dashboard for that cluster.',
  ],
  [
    'same',
    'Shoal',
    <>{site(ghUrl(), 'LGPL 3.0 or later')}. Windows and Linux</>,
    <>Ours. It makes kind and k3d clusters, shows what is in them and converts Compose files and Nomad jobs. It is a young beta, and {site('#not-shoal', 'there is a list of what it lacks')}.</>,
  ],
];

const TERMED: Row[] = [
  [
    'check',
    site('https://docs.docker.com/desktop/use-desktop/kubernetes/', 'Docker Desktop'),
    <>{site('https://docs.docker.com/subscription-billing/desktop-license/', 'Free or paid plans')}. Windows, macOS and Linux</>,
    'If you have it, look at its Kubernetes view before you install anything else. It makes a cluster and lists its nodes, pods, services and deployments. Companies with 250 employees or more, or 10 million dollars a year in revenue, have to pay.',
  ],
  [
    'check',
    site('https://lenshq.io/', 'Lens'),
    <>{site('https://lenshq.io/pricing', 'Free or paid plans')}. Windows, macOS and Linux</>,
    'Free for students, hobbyists and organizations with up to 10 million dollars a year in revenue or funding. Extensions, Flux, Argo CD and the integrations with EKS, AKS and GKE are in the paid plans.',
  ],
];

const GONE: Row[] = [
  [
    'none',
    site('https://github.com/kubernetes-retired/dashboard', 'Kubernetes Dashboard'),
    'Archived',
    'The web page you installed inside the cluster. Its own README now sends you to Headlamp.',
  ],
  [
    'none',
    site('https://github.com/MuhammedKalkan/OpenLens', 'OpenLens'),
    'No release since June 2023',
    'The builds of Lens without its closed parts. They stopped when Lens closed its code. Freelens is where that code goes on.',
  ],
];

/** The seven apps in one tank. The ones that suit the need come forward. */
function Needs() {
  return (
    <div className="types needs choices">
      <fieldset>
        <legend>I want</legend>
        {NEEDS.map(({ id, label }, i) => (
          <label key={id}>
            <input type="radio" name="need" id={`need-${id}`} defaultChecked={i === 0} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <ul className="apps-tank" aria-hidden="true">
        {APPS.map(([name, needs], i) => (
          <li
            key={name}
            className={needs.map((need) => `for-${need}`).join(' ')}
            style={{ '--i': i } as CSSProperties}>
            <Fish />
            <b>{name}</b>
          </li>
        ))}
      </ul>
      <div className="answers" aria-live="polite">
        {NEEDS.map(({ id, start, why }) => (
          <div key={id} className={`for-${id}`}>
            <h3>{start}</h3>
            <p>{why}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LensScreen() {
  return (
    <Page guide>
      <Meta
        path="lens-alternatives"
        image="og-lens.png"
        title="Free, open source Lens alternatives for Kubernetes · Shoal"
        description="Seven free and open source apps for Kubernetes, with the license, the systems and the strong point of each, what Lens still gives for free, and when not to choose Shoal."
      />

      <section className="depth d-0 guide-top guide-hero">
        <div className="wrap split even-top">
          <div className="words">
            <h1>Free, open source alternatives to Lens</h1>
            <p className="lead">
              These seven apps show you a Kubernetes cluster, cost nothing and have their code in the
              open. This is what each one is good at. One of them is ours, and for many people it is not
              the right one.
            </p>
            <div className="buttons">
              <Button href="#needs">Find yours</Button>
              <Button href="#apps" quiet>
                The whole list
              </Button>
            </div>
          </div>
          <Sheet name="About this page" text={ABOUT}>
            <Fish className="gold" />
          </Sheet>
        </div>
      </section>

      <Depth level={1}>
        <div className="wrap">
          <div className="words">
            <h2>You may not have to leave Lens</h2>
          </div>
          <div className="tools">
            <div>
              <h3>It can still be free</h3>
              <p>
                The Personal plan costs nothing for students, hobbyists and people in small
                organizations. It includes metrics, logs, Helm and port forwarding. You need an
                account, which they call a Lens ID.
              </p>
            </div>
            <div>
              <h3>Unless the organization is large</h3>
              <p>
                With more than 10 million dollars a year in revenue or funding, it has to pay for
                each person who uses Lens. Before that, you can try it for up to 30 days. The{' '}
                <a href="https://lenshq.io/pricing">page with the prices</a> has the terms.
              </p>
            </div>
            <div>
              <h3>And it is not open source now</h3>
              <p>
                It was. Mirantis, the company behind it,{' '}
                <a href="https://github.com/lensapp/lens#history-of-this-repository">
                  retired that version
                </a>
                . The old code is still on GitHub, but nobody maintains it there.
              </p>
            </div>
          </div>
        </div>
      </Depth>

      <Depth level={2} id="needs">
        <div className="wrap">
          <div className="words">
            <h2>Start with what you need</h2>
            <p>
              The gold ones are where we would start. The others may do it too.
            </p>
          </div>
          <Needs />
        </div>
      </Depth>

      <Depth level={3} id="apps" className="tables">
        <div className="wrap">
          <div className="words">
            <h2>All of them, one by one</h2>
            <p>
              In alphabetical order, as they were on {CHECKED}. Each name goes to the app and each
              license to its code or its terms. There are more apps than these. The seven open source
              ones had all published a version in the two months before.
            </p>
          </div>
          <Legend says={TERMS} />
          <Mapping
            className="apps"
            says={TERMS}
            title="Free and open source"
            from="App"
            to="License and systems"
            rows={OPEN}
          />
          <Mapping
            className="apps"
            says={TERMS}
            title="Free, with conditions"
            from="App"
            to="License and systems"
            rows={TERMED}
          />
          <Mapping
            className="apps"
            says={TERMS}
            title="No longer maintained"
            from="App"
            to="State"
            rows={GONE}
          />
          <div className="words after">
            <h3>Try two and keep one</h3>
            <p>
              There is nothing to migrate. Freelens, Headlamp, JET Pilot, k9s, Podman Desktop and
              Shoal open the clusters of the kubeconfig you already have. Install two, look for the
              same broken pod with both, and keep the one that got you there first.
            </p>
          </div>
        </div>
      </Depth>

      <Depth level={4} id="not-shoal">
        <div className="wrap">
          <div className="words">
            <h2>When Shoal is not for you</h2>
            <p>We make it, so we know where it ends. Any of these is a good reason to pick another.</p>
          </div>
          <dl className="permissions chores">
            <div>
              <dt>You use a Mac</dt>
              <dd>
                There is no download for macOS. There is only an experimental build, not signed, that
                nobody has tried on a real one.
              </dd>
            </div>
            <div>
              <dt>You look after production</dt>
              <dd>
                It asks before it deletes something, and that is all. It has no read-only mode and does
                not hide what your permissions do not allow. When you switch cluster, the terminal switches
                too, because it changes the current context of your kubeconfig.
              </dd>
            </div>
            <div>
              <dt>You want charts</dt>
              <dd>
                A plugin that comes with it lists the CPU and memory each pod uses now, if the cluster
                has metrics-server. It does not read Prometheus, so you cannot look at
                last night.
              </dd>
            </div>
            <div>
              <dt>You live in Helm, Flux or Argo CD</dt>
              <dd>It has no page for any of them. Freelens has one for Helm, and JET Pilot for all three.</dd>
            </div>
            <div>
              <dt>You edit things in place</dt>
              <dd>
                You can read and copy the YAML of a resource, not change it there. You save it as a
                manifest, edit that and apply it. To drain a node, there is the terminal.
              </dd>
            </div>
            <div>
              <dt>You want something settled</dt>
              <dd>
                Its first version is from the end of October 2026 and it is still a beta. The
                installers are not signed, so Windows warns you. It also needs kubectl, and Docker with
                kind or k3d to make clusters.
              </dd>
            </div>
          </dl>
        </div>
      </Depth>

      <Depth level={5}>
        <div className="wrap split flip">
          <Clip
            video={require('@/assets/clips/create.mp4')}
            poster={require('@/assets/clips/create.webp')}
            label="Recording of Shoal: a cluster called demo is created with kind and appears in the list of clusters"
          />
          <div className="words">
            <h2>And when it is</h2>
            <p>
              You work on Windows or Linux, and your clusters are on your own computer. Shoal creates
              them, lists 44 kinds of resource, follows logs as they are written, opens a shell in a
              pod and forwards its ports.
            </p>
            <p>
              Or you have a Compose file or some Nomad jobs, and want to see them as manifests before
              anything reaches a cluster.
            </p>
            <p>
              There is no account and no telemetry: the only request it makes by itself is to ask
              GitHub if there is a new version. Everything in it is free. Version 1.0 is meant to bring
              a marketplace, where some plugins will be paid.
            </p>
          </div>
        </div>
      </Depth>

      <GuideEnd path="/lens-alternatives" title="If it is Shoal, here it is">
        <p className="lead">
          If it is another one, we hope this page saved you an afternoon. If something on it is wrong
          or has changed, <a href={ghUrl('/issues')}>tell us</a> and we will correct it.
        </p>
      </GuideEnd>
    </Page>
  );
}
