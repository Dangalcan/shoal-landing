import type { CSSProperties } from 'react';

import { Fish } from '@/components/fish';
import { GuideEnd, Legend, Mapping, Sheet, type Row } from '@/components/guide';
import { Meta } from '@/components/meta';
import { Clip, Command, Depth, Page } from '@/components/page';
import { CONFIG } from '@/config';

/**
 * Everything the page says kompose writes was seen in the output of kompose
 * 1.38 for the files on the page. Convert them again before changing it.
 */
const COMPOSE = `services:
  web:
    build: ./web
    ports:
      - "8080:80"
    depends_on:
      - api

  api:
    build: ./api
    environment:
      DATABASE_URL: postgres://shop:example@db:5432/shop
    expose:
      - "3000"
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:3000/healthz"]

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: example
    volumes:
      - db-data:/var/lib/postgresql/data

volumes:
  db-data:`;

const FIXED = `services:
  web:
    build: ./web
>>    image: shop/web:1.0.0
    ports:
      - "8080:80"
    depends_on:
      - api

  api:
    build: ./api
>>    image: shop/api:1.0.0
    environment:
      DATABASE_URL: postgres://shop:example@db:5432/shop
    expose:
      - "3000"
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:3000/healthz"]
>>    labels:
>>      kompose.service.healthcheck.readiness.http_get_path: /healthz
>>      kompose.service.healthcheck.readiness.http_get_port: 3000

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: example
>>    expose:
>>      - "5432"
    volumes:
      - db-data:/var/lib/postgresql/data
>>    labels:
>>      kompose.volume.size: 5Gi

volumes:
  db-data:`;

const c = (text: string) => <code>{text}</code>;

const SERVICES: Row[] = [
  ['same', 'A service', c('Deployment'), <>With one pod, or as many as {c('deploy.replicas')} says.</>],
  ['same', <>{c('image')}, {c('entrypoint')}, {c('command')}</>, <>{c('image')}, {c('command')}, {c('args')}</>, 'The last two change their name, and kompose knows it.'],
  ['none', c('build'), 'Only a name for the image', <>kompose builds nothing unless you ask with {c('--build local')}. Without {c('image')}, the name is the one of the service, which is not the one Compose gives it.</>],
  ['check', c('restart'), <>{c('Deployment')}, or a bare {c('Pod')}</>, <>With {c('"no"')} or {c('on-failure')} you get a Pod that nothing replaces if its node goes.</>],
  ['check', c('healthcheck'), c('livenessProbe'), 'It restarts a container that fails. Nothing tells the Service to wait until it is ready.'],
  ['same', c('deploy.resources'), <>{c('requests')} and {c('limits')}</>, <>What you put in {c('reservations')} is the request.</>],
  ['none', c('depends_on'), 'Nothing', 'Everything starts at once. It goes without a warning.'],
];

const REACH: Row[] = [
  ['check', c('ports: "8080:80"'), <>A {c('Service')} on port 8080</>, 'It answers inside the cluster. Your localhost:8080 stays silent.'],
  ['same', c('expose'), <>A {c('Service')} too</>, 'The way to give a name to what only other services use.'],
  ['none', 'Neither of them', 'Nothing', 'No Service, so no name. In Compose it had one.'],
  ['check', c('networks'), 'Nothing', <>Every pod can reach every other. {c('--generate-network-policies')} writes the walls, and the network of the cluster has to enforce them.</>],
  ['none', <>{c('extra_hosts')}, {c('dns')}, {c('links')}</>, 'Nothing', 'They go without a warning.'],
];

const DATA: Row[] = [
  ['check', c('environment'), c('env'), 'Passwords too, in plain text.'],
  ['check', c('env_file'), <>A {c('ConfigMap')}</>, 'Whatever is in the file, passwords included, and a ConfigMap is not a Secret.'],
  ['same', <>{c('secrets')} from a file</>, <>A {c('Secret')}</>, 'External ones are not supported.'],
  ['check', 'A named volume', <>A {c('PersistentVolumeClaim')} of 100Mi</>, 'A Compose file does not say a size, so kompose picks that one. It starts empty.'],
  ['check', <>A file or a folder, {c('./nginx.conf:/…')}</>, <>A {c('ConfigMap')} with a copy</>, 'What you change on your disk no longer reaches the container. It holds 1 MiB at most.'],
  ['none', <>{c('devices')}, {c('ulimits')}, {c('security_opt')}</>, 'Nothing', 'They go without a warning.'],
];

/** Three services and the pipe that is missing until the db has a Service. */
function Reach() {
  return (
    <div className="reach">
      <label className="switch">
        <input type="checkbox" id="expose" />
        <span className="track" aria-hidden="true">
          <Fish />
        </span>
        <span>
          Add <code>expose: ["5432"]</code> to db
        </span>
      </label>
      <svg viewBox="0 0 1200 250" aria-hidden="true">
        <g className="tubes">
          <path className="outside" d="M250 150H480M720 150H772M898 150H950" />
          <path className="inside" d="M230 150H500M700 150H772M898 150H970" />
          <g className="missing">
            <path className="outside" d="M766 150H904" />
            <path className="inside" d="M760 150H910" />
          </g>
        </g>
        {[20, 485, 950].map((x) => (
          <g key={x} className="bowl">
            <rect x={x} y="60" width="230" height="170" rx="26" />
            <path d={`M${x + 14} 92H${x + 216}`} />
          </g>
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i} className={i === 2 ? 'asks gold' : 'asks'} style={{ '--i': i } as CSSProperties}>
            <use href="#fish" x="-32" y="-14" width="64" height="28" />
          </g>
        ))}
        <g className="at-home gold">
          <use href="#fish" x="1010" y="162" width="110" height="47" />
        </g>
      </svg>
      <ul aria-hidden="true">
        <li>
          <b>web</b>
        </li>
        <li>
          <b>api</b> asks for db:5432
        </li>
        <li>
          <b>db</b>
          <span className="lost-name"> has no name</span>
          <span className="found-name"> has a Service</span>
        </li>
      </ul>
      <p className="says" aria-live="polite">
        <span className="lost-name">
          <code>WARN Service "db" won't be created because 'ports' is not specified</code>
        </span>
        <span className="found-name">
          kompose writes <code>db-service.yaml</code>, and the name <code>db</code> works again.
        </span>
      </p>
    </div>
  );
}

export default function ComposeScreen() {
  return (
    <Page guide>
      <Meta
        path="docker-compose-to-kubernetes"
        image="og-compose.png"
        title="Docker Compose to Kubernetes: convert it, then fix this · Shoal"
        description="Turn a Docker Compose file into Kubernetes manifests with kompose, see what each key becomes, and fix what it leaves: missing Services, images, passwords and disk sizes."
      />

      <section className="depth d-0 guide-top guide-hero">
        <div className="wrap split even-top">
          <div className="words">
            <h1>Docker Compose to Kubernetes, and what to fix after</h1>
            <p className="lead">
              kompose converts a Compose file with one command. The manifests can be valid and the
              app still not work. This is what it writes for a small shop, and what to change before
              you apply it.
            </p>
            <Command>kompose convert -f compose.yaml -o k8s/</Command>
            <p className="small">
              <a href="https://kompose.io/installation/">Install kompose</a> first. On Windows,{' '}
              <code>winget install Kubernetes.kompose</code>. The results on this page are from
              version 1.38.
            </p>
          </div>
          <Sheet name="compose.yaml" text={COMPOSE} className="straight">
            <Fish className="gold" />
          </Sheet>
        </div>
      </section>

      <Depth level={1}>
        <div className="wrap">
          <div className="words">
            <h2>The database loses its name</h2>
            <p>
              In Compose, api reaches the database at <code>db</code> because every service has its
              name on the network. In Kubernetes a name comes with a Service, and kompose writes one
              only for services with <code>ports</code> or <code>expose</code>. The
              database of this shop has neither.
            </p>
          </div>
          <Reach />
        </div>
      </Depth>

      <Depth level={2} className="tables">
        <div className="wrap">
          <div className="words">
            <h2>What each key becomes</h2>
            <p>
              The keys most files use. The <a href="https://kompose.io/conversion/">whole list</a> is
              in the documentation of kompose.
            </p>
          </div>
          <Legend />
          <Mapping title="Services" from="Compose" to="Kubernetes" rows={SERVICES} />
          <Mapping title="Names and ports" from="Compose" to="Kubernetes" rows={REACH} />
          <Mapping title="Configuration and data" from="Compose" to="Kubernetes" rows={DATA} />
        </div>
      </Depth>

      <Depth level={3}>
        <div className="wrap split even-top">
          <div className="words">
            <h2>The same file, ready to convert</h2>
            <p>
              The nine new lines are valid Compose, so one file keeps working for both.
            </p>
            <h3>An image with a tag</h3>
            <p>
              Without a tag, or with <code>latest</code>, Kubernetes asks a registry every time and
              never looks at the image you built. With one, build it and hand it to the cluster. Add{' '}
              <code>--name</code> if yours is not called kind:
            </p>
            <Command>docker compose build</Command>
            <Command>kind load docker-image shop/web:1.0.0 shop/api:1.0.0</Command>
            <p>
              A cluster that is not on your computer needs them in a registry it can read.
            </p>
            <h3>A name for the database</h3>
            <p>
              <code>expose</code> is enough. It opens nothing on your computer.
            </p>
            <h3>A moment to be ready</h3>
            <p>
              The two labels add a readiness probe, so that nothing is sent to api before it answers.
            </p>
            <h3>A disk of a sensible size</h3>
            <p>
              Say how big it has to be. Not every kind of storage lets you make it larger later.
            </p>
          </div>
          <Sheet name="compose.yaml, with nine lines more" text={FIXED} className="straight" />
        </div>
      </Depth>

      <Depth level={4}>
        <div className="wrap">
          <div className="words">
            <h2>What stays for you</h2>
            <p>No line in the Compose file solves these. Change the manifests, or the program.</p>
          </div>
          <dl className="permissions chores">
            <div>
              <dt>Passwords</dt>
              <dd>
                The one of the database is in the Deployment of db, and again in the <code>DATABASE_URL</code> of
                api. Put it in a Secret and refer to it with <code>secretKeyRef</code>.
              </dd>
            </div>
            <div>
              <dt>The order of things</dt>
              <dd>
                web, api and db start together. Let api try again until the database answers, or give
                it an init container that waits.
              </dd>
            </div>
            <div>
              <dt>Your browser</dt>
              <dd>
                To look at it, <code>kubectl port-forward service/web 8080:8080</code>. To publish
                it, an Ingress, which the label <code>kompose.service.expose</code> can write.
              </dd>
            </div>
            <div>
              <dt>The data you have</dt>
              <dd>
                The new disk is empty. Dump the database from Compose and restore it in the pod.
              </dd>
            </div>
          </dl>
        </div>
      </Depth>

      <Depth level={5} id="shoal">
        <div className="wrap split flip">
          <Clip
            video={require('@/assets/clips/compose.mp4')}
            poster={require('@/assets/clips/compose.webp')}
            label="Recording of Shoal: a Docker Compose file converted into nine Kubernetes manifests"
          />
          <div className="words">
            <h2>The same, in a window</h2>
            <p>
              Shoal runs kompose on the file you choose and shows the manifests one by one. Change
              what you want, take out what you do not, and keep the rest in a folder.
            </p>
            <p>
              Then apply the folder in one go, into a namespace it can create for you: configuration
              and disks first, then Services and workloads. Each manifest gets its own result.
            </p>
            {CONFIG.appVersion === '0.10.0' ? (
              <p>
                Two things it does not do yet. Version 0.10.0 does not show the warnings of kompose,
                so run the command once and read them. It lists the images that come from{' '}
                <code>build:</code>, but it does not check their tags.
              </p>
            ) : null}
          </div>
        </div>
      </Depth>

      <GuideEnd path="/docker-compose-to-kubernetes" title="Bring your Compose file">
        <p className="lead">
          kompose does the converting, so you need it installed. Shoal is where you read the result,
          fix it and apply it.
        </p>
      </GuideEnd>
    </Page>
  );
}
