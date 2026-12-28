import type { CSSProperties } from 'react';

import { Fish } from '@/components/fish';
import { GuideEnd, Legend, Mapping, Sheet, type Row } from '@/components/guide';
import { Meta } from '@/components/meta';
import { Button, Depth, Page, Shot } from '@/components/page';
import { ghUrl } from '@/config';

/**
 * What the page says about Nomad comes from its job specification, what it
 * says about Kubernetes from its documentation, and what it says about Shoal
 * from docs/NOMAD_MIGRATION.md of the app at this tag.
 */
const TAG = 'v0.10.0';
const fixture = (name: string) => ghUrl(`/blob/${TAG}/electron/__tests__/fixtures/nomad/${name}`);

/** A fish in one of the three nodes: which node, and where in it (percent). */
type Place = [node: number, x: number, y: number];

const TYPES: {
  id: string;
  label: string;
  becomes: string;
  text: string;
  fish: Place[];
}[] = [
  {
    id: 'service',
    label: 'service',
    becomes: 'Deployment',
    text: 'As many pods as the count says, on whichever nodes have room for them. A pod that dies is replaced.',
    fish: [[0, 34, 34], [0, 66, 66], [2, 50, 48]],
  },
  {
    id: 'per-alloc',
    label: 'service, per_alloc volume',
    becomes: 'StatefulSet',
    text: 'Each allocation had a volume of its own. Each pod gets a number and a claim that stays with it.',
    fish: [[0, 50, 36], [1, 50, 36], [2, 50, 36]],
  },
  {
    id: 'system',
    label: 'system',
    becomes: 'DaemonSet',
    text: 'One pod on every node, and on every node that joins later. There is no number of replicas to set.',
    fish: [[0, 50, 50], [1, 50, 50], [2, 50, 50]],
  },
  {
    id: 'batch',
    label: 'batch',
    becomes: 'Job',
    text: 'It runs until it ends well, and then it is done. The count becomes completions and parallelism.',
    fish: [[0, 50, 50], [1, 36, 34], [1, 64, 66]],
  },
  {
    id: 'periodic',
    label: 'batch, periodic',
    becomes: 'CronJob',
    text: 'A new Job every time the schedule says, on any node. Seconds are gone: a CronJob has five fields.',
    fish: [[1, 50, 40], [0, 50, 60], [2, 50, 50]],
  },
];

function JobTypes() {
  return (
    <div className="types choices">
      <fieldset>
        <legend>The job is</legend>
        {TYPES.map((type, i) => (
          <label key={type.id}>
            <input type="radio" name="type" id={`type-${type.id}`} defaultChecked={i === 0} />
            <span>{type.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="nodes" aria-hidden="true">
        {[0, 1, 2].map((node) => (
          <div key={node} className="node">
            <p>node {node + 1}</p>
            {TYPES.flatMap((type) =>
              type.fish.map(([at, x, y], i) =>
                at === node ? (
                  <span
                    key={`${type.id}-${i}`}
                    className={`fry for-${type.id}`}
                    style={{ left: `${x}%`, top: `${y}%`, '--i': i } as CSSProperties}>
                    <Fish className={i === 0 ? 'gold' : ''} />
                    {type.id === 'per-alloc' ? <b>data-{i}</b> : null}
                  </span>
                ) : null,
              ),
            )}
          </div>
        ))}
      </div>
      <div className="answers" aria-live="polite">
        {TYPES.map((type) => (
          <div key={type.id} className={`for-${type.id}`}>
            <h3>{type.becomes}</h3>
            <p>{type.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const JOB = `group "frontend" {
>>  count = 3

  task "server" {
    driver = "docker"

    config {
      image = "ghcr.io/example/shop:1.4.2"
    }

    resources {
>>      cpu    = 500
      memory = 256
    }
  }
}`;

const DEPLOYMENT = `kind: Deployment
spec:
>>  replicas: 3
  template:
    spec:
      containers:
        - name: server
          image: ghcr.io/example/shop:1.4.2
          resources:
            requests:
>>              cpu: 250m
              memory: 256Mi`;

const c = (text: string) => <code>{text}</code>;

const TASKS: Row[] = [
  ['same', c('group'), <>A pod, and the workload that runs it</>, 'Nomad puts the tasks of a group on the same client, and Kubernetes the containers of a pod on the same node.'],
  ['same', c('count'), c('replicas'), <>In a Job it is {c('completions')} and {c('parallelism')}.</>],
  ['same', c('task'), 'A container of the pod', 'They share one network address, so two tasks of a group cannot listen on the same port.'],
  ['same', c('hook = "prestart"'), 'An init container', 'It has to end well before the others start.'],
  ['same', c('sidecar = true'), <>An init container with {c('restartPolicy: Always')}</>, 'For a prestart task. A poststart sidecar can be one more container.'],
  ['none', <>{c('poststart')}, {c('poststop')}</>, 'Nothing', <>No container runs once after the others start or stop. A {c('postStart')} or {c('preStop')} hook runs inside a container that is already there.</>],
  ['same', <>{c('image')} of docker or podman</>, c('image'), <>For a private registry, the {c('auth')} block becomes {c('imagePullSecrets')}.</>],
  ['check', c('entrypoint'), c('command'), 'The names cross over.'],
  ['check', <>{c('command')} and {c('args')}</>, c('args'), <>In {c('command')} they would replace the entrypoint of the image.</>],
  ['none', <>{c('exec')}, {c('raw_exec')}, {c('java')}, {c('qemu')}</>, 'Nothing', 'A pod runs container images. Build one first.'],
  ['check', c('user'), c('securityContext.runAsUser'), 'It takes a number. A user given by name has to be set in the image.'],
  ['check', c('kill_timeout'), c('terminationGracePeriodSeconds'), 'One for the whole pod, so the longest of the group. Without one, Nomad waits 5 seconds and Kubernetes 30.'],
];

const RESOURCES: Row[] = [
  ['check', <>{c('cpu')}, in MHz</>, c('requests.cpu'), 'Divide by the clock of your nodes: 500 MHz is a quarter of a 2 GHz core, 250m. Leave the limit out to let it use idle CPU, as Nomad does.'],
  ['check', c('cores'), <>{c('requests.cpu')} and {c('limits.cpu')}</>, 'Nomad keeps those cores for the task alone. Kubernetes does it only on nodes with the static CPU manager policy.'],
  ['same', c('memory'), <>{c('requests.memory')} and {c('limits.memory')}</>, 'A task that goes over its memory is killed in both.'],
  ['same', c('memory_max'), c('limits.memory'), <>Then {c('memory')} is only the request.</>],
  ['check', <>No {c('resources')} block</>, 'Write one', 'Nomad gives a task 100 MHz and 300 MB. Kubernetes gives it nothing, unless the namespace has a LimitRange.'],
  ['check', c('device'), <>A limit such as {c('nvidia.com/gpu')}</>, 'The nodes need the device plugin of the maker.'],
];

const NETWORK: Row[] = [
  ['same', <>{c('port')} with {c('to')}</>, c('containerPort'), 'Every pod has an address of its own, so nothing has to be mapped to the node.'],
  ['check', <>{c('port')} with {c('static')}</>, 'The port of a Service', <>It was open on the node. To reach it from outside, make the Service a {c('NodePort')} or a {c('LoadBalancer')}.</>],
  ['check', <>{c('port')} with neither</>, 'A port you choose', <>Nomad picks one from 20000 to 32000 for each allocation. A pod needs no luck: fix a number, and set {c('NOMAD_PORT_<label>')} if the program reads it.</>],
  ['same', c('service'), c('Service'), 'Other pods find it by its name, through the DNS of the cluster.'],
  ['none', <>Traefik or Fabio {c('tags')}</>, <>{c('Ingress')} or {c('HTTPRoute')}</>, 'A Service has no tags. Write the route.'],
  ['check', c('check'), c('readinessProbe'), 'A container has one, and a service can have several checks. Choose the one that means ready.'],
  ['same', c('check_restart'), c('livenessProbe'), <>{c('limit')} is {c('failureThreshold')} and {c('grace')} is {c('initialDelaySeconds')}.</>],
  ['none', 'Consul Connect', 'A service mesh', 'Upstreams, intentions and gateways are configured again in the one you choose.'],
];

const CONFIGURATION: Row[] = [
  ['check', c('env'), c('env'), 'Passwords come along in plain text. Move them to a Secret.'],
  ['same', <>{c('template')} with fixed text</>, 'A ConfigMap, mounted as a file', <>A Secret if it was written under {c('secrets/')}.</>],
  ['same', <>{c('template')} with {c('env = true')}</>, <>{c('envFrom')}</>, 'With a ConfigMap or a Secret behind it.'],
  ['none', <>{c('template')} with {c('{{ }}')}</>, 'Nothing renders it', 'Write the final text, or have something in the cluster write it, such as an init container.'],
  ['none', c('vault'), 'An operator or a driver', 'Vault Agent injector, the Secrets Store CSI driver or External Secrets.'],
  ['none', c('artifact'), 'An init container that downloads it', 'Or put it in the image, which is one thing less that can fail at the start.'],
  ['check', c('meta'), 'Annotations', <>If the program reads {c('NOMAD_META_<key>')}, set those variables too.</>],
  ['check', c('${NOMAD_ALLOC_ID}'), <>{c('fieldRef')}, as a variable</>, 'The pod can give a container its name, its address and the name of its node.'],
  ['none', <>{c('variable')} and {c('-var-file')}</>, 'Kustomize or Helm', 'A manifest has no variables.'],
];

const STORAGE: Row[] = [
  ['check', c('volume'), c('PersistentVolumeClaim'), 'A claim needs a size, and a job does not say one. A claim starts empty: copy the data.'],
  ['same', c('per_alloc = true'), <>{c('volumeClaimTemplates')} of a StatefulSet</>, 'One claim for each pod, kept when the pod is replaced.'],
  ['check', <>{c('count')} above 1 on one volume</>, c('ReadWriteMany'), <>With {c('ReadWriteOnce')}, which is what most disks offer, one node mounts it at a time.</>],
  ['check', 'A path of the host', c('hostPath'), 'The pod sees the disk of whichever node it lands on.'],
  ['same', <>{c('alloc/')}, {c('local/')}</>, c('emptyDir'), 'Gone with the pod.'],
];

const ROLLOUTS: Row[] = [
  ['same', c('max_parallel'), c('maxUnavailable'), <>With {c('maxSurge: 0')}, so that no extra pod starts first.</>],
  ['same', c('min_healthy_time'), c('minReadySeconds'), 'Without one, Nomad waits 10 seconds and Kubernetes none.'],
  ['same', c('progress_deadline'), c('progressDeadlineSeconds'), 'When it passes, Kubernetes says so and does nothing else.'],
  ['none', <>{c('canary')}, {c('auto_revert')}, {c('auto_promote')}</>, 'Argo Rollouts or Flagger', <>A Deployment only goes forward. Going back is {c('kubectl rollout undo')}, by hand.</>],
  ['same', <>{c('constraint')} on system or architecture</>, c('nodeSelector'), <>{c('kubernetes.io/os')} and {c('kubernetes.io/arch')}, which every node has.</>],
  ['check', <>Any other {c('constraint')}, {c('node_pool')}</>, 'A node label, and a selector or an affinity', 'Put the labels on your nodes first.'],
  ['same', c('distinct_hosts'), 'Pod anti-affinity', <>On {c('kubernetes.io/hostname')}.</>],
  ['check', <>{c('affinity')}, {c('spread')}</>, <>Preferred node affinity, {c('topologySpreadConstraints')}</>, 'Weights go from 1 to 100. A negative one becomes a rule to stay away.'],
  ['check', c('priority'), c('PriorityClass'), 'An object of the cluster, not a number in the job.'],
  ['check', c('scaling'), c('HorizontalPodAutoscaler'), 'To scale on CPU or memory, the cluster needs a metrics server.'],
  ['check', <>{c('restart')}, {c('reschedule')}</>, 'Built in', <>A Deployment restarts its pods without a limit of attempts, with a growing wait in between. A Job has {c('backoffLimit')}.</>],
  ['check', c('periodic'), c('CronJob'), <>Without a time zone, Nomad reads the schedule in UTC and Kubernetes in the one of its control plane. Set {c('timeZone')}. {c('prohibit_overlap')} is {c('concurrencyPolicy: Forbid')}.</>],
  ['none', c('parameterized'), 'A Job that you create for each run', 'There is no dispatch. Keep one suspended to copy from, or create them from a program.'],
  ['none', c('sysbatch'), 'Nothing', 'No workload runs once on every node and ends.'],
];

const CHECK_BEFORE = `service {
  name = "web-frontend"
  port = "http"

  check {
    type     = "http"
    path     = "/healthz"
    interval = "10s"
    timeout  = "2s"

    check_restart {
>>      limit = 3
>>      grace = "45s"
    }
  }
}`;

const CHECK_AFTER = `readinessProbe:
  httpGet:
    path: /healthz
    port: 8080
  periodSeconds: 10
  timeoutSeconds: 2
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
>>  initialDelaySeconds: 45
  periodSeconds: 10
  timeoutSeconds: 2
>>  failureThreshold: 3`;

const PORT_BEFORE = `port "metrics" {
>>  static = 9100
}`;

const PORT_AFTER = `kind: Service
metadata:
  name: web
spec:
  ports:
    - name: metrics
>>      port: 9100
      targetPort: 9100`;

const ENV_BEFORE = `template {
  data        = <<-EOT
    FEATURE_FLAGS=a,b
    REGION=eu
  EOT
>>  destination = "secrets/app.env"
  env         = true
}`;

const ENV_AFTER = `kind: Secret
metadata:
  name: web-server-env
stringData:
  FEATURE_FLAGS: a,b
  REGION: eu
---
envFrom:
  - secretRef:
>>      name: web-server-env`;

export default function NomadScreen() {
  return (
    <Page guide>
      <Meta
        path="nomad-to-kubernetes"
        image="og-nomad.png"
        title="Nomad to Kubernetes: what every part of a job becomes · Shoal"
        description="How a Nomad job maps to Kubernetes: job types, tasks, ports, checks, templates, volumes and rollouts, with a job, its manifests and what has no equivalent."
      />

      <section className="depth d-0 guide-top guide-hero">
        <div className="wrap split even-top">
          <div className="words">
            <h1>Nomad to Kubernetes, block by block</h1>
            <p className="lead">
              What each part of a Nomad job becomes, what has no equivalent, and what you have to
              decide yourself. You can do it by hand with this page, or let Shoal write the first
              version.
            </p>
            <div className="buttons">
              <Button href="#blocks">Go to the tables</Button>
              <Button href="#shoal" quiet>
                Convert a job
              </Button>
            </div>
          </div>
          <div className="crossing">
            <Sheet name="web.nomad.hcl, in part" text={JOB} />
            <Sheet name="web-deployment.yaml, in part" text={DEPLOYMENT}>
              <Fish className="gold" />
            </Sheet>
          </div>
        </div>
      </section>

      <Depth level={1}>
        <div className="wrap">
          <div className="words">
            <h2>Start with the type of the job</h2>
            <p>
              It decides which object you write. Each group of the job becomes one of these, with its
              tasks as the containers of a pod.
            </p>
          </div>
          <JobTypes />
        </div>
      </Depth>

      <Depth level={2} id="blocks" className="tables">
        <div className="wrap">
          <div className="words">
            <h2>Then go block by block</h2>
            <p>
              The names on the left are the ones of the{' '}
              <a href="https://developer.hashicorp.com/nomad/docs/job-specification">
                Nomad job specification
              </a>
              .
            </p>
          </div>
          <Legend />
          <Mapping title="Groups and tasks" from="Nomad" to="Kubernetes" rows={TASKS} />
          <Mapping title="CPU and memory" from="Nomad" to="Kubernetes" rows={RESOURCES} />
          <Mapping title="Ports, services and checks" from="Nomad" to="Kubernetes" rows={NETWORK} />
        </div>
      </Depth>

      <Depth level={3} className="tables">
        <div className="wrap">
          <Mapping title="Configuration and secrets" from="Nomad" to="Kubernetes" rows={CONFIGURATION} />
          <Mapping title="Storage" from="Nomad" to="Kubernetes" rows={STORAGE} />
          <Mapping title="Rollouts, placement and schedules" from="Nomad" to="Kubernetes" rows={ROLLOUTS} />
        </div>
      </Depth>

      <Depth level={4}>
        <div className="wrap">
          <div className="words">
            <h2>Three pieces, before and after</h2>
            <p>
              They come from a job written to test Shoal, next to what it became. The{' '}
              <a href={fixture('web.nomad.hcl')}>whole job</a> and{' '}
              <a href={fixture('web.expected.yaml')}>all its manifests</a> are in the repository.
            </p>
          </div>
          <div className="facing">
            <Sheet name="A check that restarts" text={CHECK_BEFORE} />
            <Sheet name="Two probes" text={CHECK_AFTER} />
            <Sheet name="A static port" text={PORT_BEFORE} />
            <Sheet name="A Service" text={PORT_AFTER} />
            <Sheet name="A template of variables" text={ENV_BEFORE} />
            <Sheet name="A Secret, and the container that reads it" text={ENV_AFTER} />
          </div>
        </div>
      </Depth>

      <Depth level={5} id="shoal">
        <div className="wrap split">
          <div className="words">
            <h2>Shoal writes the first version</h2>
            <p>
              Open Migrate, choose Nomad and pick your job files, up to 50 at a time. This part of
              Shoal is in beta: take what it writes as a start, not as a finished migration.
            </p>
            <p>
              It reads <code>.nomad.hcl</code> files with the <code>nomad</code> program on your
              computer, which only prints the job as JSON and talks to no server. If you export the
              job yourself with <code>nomad job inspect</code>, you do not even need that.
            </p>
          </div>
          <Shot
            image={require('@/assets/screenshots/migrate-dark.webp')}
            alt="Shoal after converting the job web into 6 resources: 3 security warnings, 3 parts not converted and 8 converted with an assumption"
          />
        </div>
        <div className="wrap split even">
          <div className="words">
            <h2>It tells you what is left</h2>
            <p>
              The list on the screen is the one of the job above. Security comes first: registry
              credentials and Vault or Consul tokens are never copied, and a variable that looks
              like a password is pointed out. Then what it did not convert, and then what it had to assume.
            </p>
          </div>
          <div className="words">
            <h2>What it assumes</h2>
            <p>
              A core of 2000 MHz, volumes of 1Gi, and ports from 20000 for the ones Nomad picked.
              Check the three. The manifests name no namespace: you choose it when you apply them,
              one by one or the whole folder.
            </p>
            <p>
              Nothing reaches a cluster before that.{' '}
              <a href={ghUrl(`/blob/${TAG}/docs/NOMAD_MIGRATION.md`)}>
                Every conversion and every warning, explained
              </a>
              .
            </p>
          </div>
        </div>
      </Depth>

      <GuideEnd path="/nomad-to-kubernetes" title="Try it on one of your jobs">
        <p className="lead">
          Shoal writes the manifests and the list of what is left. You read both before any cluster
          sees them.
        </p>
      </GuideEnd>
    </Page>
  );
}
