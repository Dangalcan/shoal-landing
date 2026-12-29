import { Fish } from '@/components/fish';
import { GuideEnd, Sheet } from '@/components/guide';
import { Meta } from '@/components/meta';
import { Button, Clip, Command, Depth, Page, Shot } from '@/components/page';
import { Pipe } from '@/components/pipe';

const PORTS = `kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
    extraPortMappings:
>>      - containerPort: 30080
>>        hostPort: 8080`;

/** Where a pod really is: a glass inside a glass inside a glass. */
function Glasses() {
  return (
    <div className="glasses" role="img" aria-label="Windows holds the Linux virtual machine of Docker, which holds the container that is the node of the cluster, which holds the pods">
      <div className="glass">
        <p>Windows</p>
        <div className="glass">
          <p>Docker’s Linux virtual machine</p>
          <div className="glass">
            <p>
              <b>demo-control-plane</b>, a container that is the node
            </p>
            <div className="pods">
              <Fish />
              <Fish className="gold" />
              <Fish />
              <Fish />
            </div>
            <p>your pods</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function KindScreen() {
  return (
    <Page guide>
      <Meta
        path="kind-on-windows"
        image="og-kind.png"
        title="kind on Windows: install it, create a cluster, see inside · Shoal"
        description="Run a local Kubernetes cluster with kind on Windows 10 or 11: what to install, how to create it, why localhost and LoadBalancer do not answer, and a desktop app to look inside."
      />

      <section className="depth d-0 guide-top guide-hero">
        <div className="wrap split">
          <div className="words">
            <h1>Run kind on Windows and see inside</h1>
            <p className="lead">
              kind makes a Kubernetes cluster out of Docker containers. This is what to install on
              Windows 10 or 11, how to create a cluster, why localhost does not answer at first, and
              how to do it from a window instead of a terminal.
            </p>
            <div className="buttons">
              <Button href="#install">What to install</Button>
              <Button href="#inside" quiet>
                The desktop app
              </Button>
            </div>
          </div>
          <Glasses />
        </div>
      </section>

      <Depth level={1} id="install">
        <div className="wrap">
          <div className="words">
            <h2>Docker, kubectl and kind</h2>
            <p>
              In a terminal, with winget, which Windows 11 and recent versions of Windows 10 include.
              Open a new terminal when they finish, or it will not find them.
            </p>
          </div>
          <div className="tools">
            <div>
              <h3>Docker Desktop</h3>
              <p>
                It runs the containers that make the cluster. Leave it on Linux containers, which is
                how it comes: kind cannot work with Windows ones.
              </p>
              <Command>winget install Docker.DockerDesktop</Command>
            </div>
            <div>
              <h3>kubectl</h3>
              <p>
                It talks to the cluster. Docker Desktop brings one, so you may have it already. To
                install it on its own:
              </p>
              <Command>winget install Kubernetes.kubectl</Command>
            </div>
            <div>
              <h3>kind</h3>
              <p>
                It creates and deletes the clusters, and puts your images in them. Scoop and
                Chocolatey have it too.
              </p>
              <Command>winget install Kubernetes.kind</Command>
            </div>
          </div>
        </div>
      </Depth>

      <Depth level={2}>
        <div className="wrap split">
          <div className="words">
            <h2>Create a cluster</h2>
            <p>
              Start Docker Desktop and give the cluster a name. The first time takes longer, because
              kind downloads the image of its node.
            </p>
            <Command>kind create cluster --name demo</Command>
            <Command>kubectl get nodes --context kind-demo</Command>
            <p>
              Its context is <code>kind-</code> and the name. When you are done, this deletes it with
              everything in it:
            </p>
            <Command>kind delete cluster --name demo</Command>
          </div>
          <div className="words">
            <Clip
              video={require('@/assets/clips/create.mp4')}
              poster={require('@/assets/clips/create.webp')}
              label="Recording of Shoal: a cluster called demo is created with kind and appears in the list of clusters"
            />
            <p>
              In Shoal, write the name, choose kind or k3d and press Create Cluster. It runs that
              same first command, and tells you if kind is missing or Docker is not running. The
              recording leaves out the wait.
            </p>
          </div>
        </div>
      </Depth>

      <Depth level={3} className="ports">
        <div className="wrap words">
          <h2>
            Why localhost <br />
            stays silent
          </h2>
          <p>
            On Windows, Docker keeps its containers in a virtual machine, and their network does not
            come out of it. You cannot open the address of a node in your browser, and a Service of
            type <code>LoadBalancer</code> stays <code>&lt;pending&gt;</code>, because kind alone has
            nobody to give it an address. You need a pipe.
          </p>
        </div>
        <Pipe />
        <div className="wrap ways">
          <div>
            <h3>For a look: port-forward</h3>
            <p>It works with any cluster, for as long as the command runs and the pod lives.</p>
            <Command>kubectl port-forward service/web 8080:80</Command>
            <p>
              In Shoal it is the Forward Port button of a pod or a service. It stays open until you
              stop it or quit, and one page lists them all.
            </p>
          </div>
          <div>
            <h3>For every day: map a port</h3>
            <p>
              Write it in a file before you create the cluster, because it cannot be added later. A{' '}
              <code>NodePort</code> Service on 30080 then answers at localhost:8080.
            </p>
            <Sheet name="kind.yaml" text={PORTS} className="straight" />
            <Command>kind create cluster --name demo --config kind.yaml</Command>
          </div>
          <div>
            <h3>For LoadBalancer: one more program</h3>
            <p>
              <a href="https://github.com/kubernetes-sigs/cloud-provider-kind">cloud-provider-kind</a>
              , from the same project, gives those Services an address while it runs. On Windows it
              needs a terminal opened as administrator, and you reach the Service through a port of
              localhost.
            </p>
          </div>
        </div>
      </Depth>

      <Depth level={4}>
        <div className="wrap split even">
          <div className="words">
            <h2>Use an image you built</h2>
            <p>
              The cluster does not see the images of your Docker. Hand them over, with a tag that is
              not <code>latest</code>: with that one, or with none, Kubernetes looks for the image in
              a registry every time.
            </p>
            <Command>docker build -t shop/web:1.0.0 .</Command>
            <Command>kind load docker-image shop/web:1.0.0 --name demo</Command>
          </div>
          <div className="words">
            <h2>If it says “content digest … not found”</h2>
            <p>
              It can happen when Docker uses its containerd image store. Save the image for one
              platform and load the file instead. This is the way around it that{' '}
              <a href="https://kind.sigs.k8s.io/docs/user/known-issues/">kind itself suggests</a>:
            </p>
            <Command>docker image save --platform linux/amd64 -o web.tar shop/web:1.0.0</Command>
            <Command>kind load image-archive web.tar --name demo</Command>
          </div>
        </div>
      </Depth>

      <Depth level={5} id="inside">
        <div className="wrap split flip">
          <Shot
            image={require('@/assets/screenshots/cluster-details-light.webp')}
            dark={require('@/assets/screenshots/cluster-details-dark.webp')}
            alt="Shoal showing the pods of a local kind cluster, with their status, restarts and age"
          />
          <div className="words">
            <h2>See what is inside</h2>
            <p>
              kind has no window of its own. Shoal is a desktop app that opens the cluster and shows
              what runs in it: a table for each of 44 kinds of resource, the YAML of what is in them,
              and buttons to scale or restart a Deployment and to delete what you no longer need.
            </p>
            <p>
              It reads the same kubeconfig as kubectl, so it also lists the clusters you created in
              the terminal, with a file or without.
            </p>
          </div>
        </div>
        <div className="wrap split">
          <div className="words">
            <h2>When a pod misbehaves</h2>
            <p>
              Describe it, read its log as it is written, or open a shell in it. All three are in the
              row of the pod.
            </p>
          </div>
          <Clip
            video={require('@/assets/clips/logs.mp4')}
            poster={require('@/assets/clips/logs.webp')}
            height={616}
            label="Recording of Shoal: the logs of a pod arriving live while a filter keeps the lines with the word orders"
          />
        </div>
      </Depth>

      <Depth level={6}>
        <div className="wrap split even">
          <div className="words">
            <h2>If you would rather use k3d</h2>
            <p>
              It does the same with k3s, a lightweight Kubernetes. Shoal creates and deletes its clusters
              too.
            </p>
            <Command>winget install k3d.k3d</Command>
            <Command>k3d cluster create demo</Command>
            <Command>k3d image import shop/web:1.0.0 --cluster demo --mode direct</Command>
            <p>
              Keep <code>--mode direct</code>: without it, k3d can say that it imported the image
              when it did not.
            </p>
          </div>
          <div className="words">
            <h2>If you want less, or use Linux</h2>
            <p>
              Docker Desktop can make one cluster by itself, with kind if you choose it, in Settings,
              Kubernetes. It has a view with its pods, services and deployments. If that is enough,
              you do not need anything else on this page.
            </p>
            <p>
              On Linux the kind and kubectl commands are the same. With Docker Engine there is no
              virtual machine in between, and your computer reaches the nodes directly.
            </p>
          </div>
        </div>
      </Depth>

      <GuideEnd path="/kind-on-windows" title="Put a window on it">
        <p className="lead">
          With winget, one command installs Shoal, and kubectl if winget has not installed it before.
          Docker and kind are up to you.
        </p>
        <Command>winget install Dangalcan.Shoal</Command>
      </GuideEnd>
    </Page>
  );
}
