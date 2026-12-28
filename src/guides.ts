/**
 * The pages by use case. The footer, the end of each guide and the Home page
 * link to them from here. The sitemap does not: finish-export.js reads it
 * from the pages that were exported.
 */
export const GUIDES = [
  {
    path: '/nomad-to-kubernetes',
    name: 'Nomad to Kubernetes',
    about: 'What every block of a job becomes, and what has no equivalent.',
  },
  {
    path: '/docker-compose-to-kubernetes',
    name: 'Docker Compose to Kubernetes',
    about: 'What kompose writes, and what it leaves for you to fix.',
  },
  {
    path: '/kind-on-windows',
    name: 'kind on Windows',
    about: 'What to install, how to create a cluster and how to reach it.',
  },
  {
    path: '/lens-alternatives',
    name: 'Lens alternatives',
    about: 'Seven open source apps, and which one suits you.',
  },
] as const;

export type GuidePath = (typeof GUIDES)[number]['path'];
