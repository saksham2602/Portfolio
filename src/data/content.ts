// Every fact on the site lives here. Source: the December 2026 resume.

export const profile = {
  name: 'Saksham Bhatia',
  first: 'Saksham',
  last: 'Bhatia',
  role: 'Software developer',
  focus: 'AI systems & full-stack products',
  email: 'bhatiasaksham26@gmail.com',
  resume: '/Saksham-Bhatia-Resume.pdf',
  photo: '/profile-pic.jpg',
  links: [
    { label: 'GitHub', href: 'https://github.com/saksham2602' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/saksham-bhatia-932aba25a/' },
    { label: 'LeetCode', href: 'https://leetcode.com/u/uB0ZwAaa7O/' },
  ],
};

export type SystemId = 'sourcing' | 'support' | 'interview' | 'commerce';

export interface System {
  id: SystemId;
  where: string;
  when: string;
  title: [string, string];
  summary: string;
  facts: { value: string; label: string }[];
  stack: string[];
}

export const systems: System[] = [
  {
    id: 'sourcing',
    where: 'Recruiting',
    when: '2026',
    title: ['AI candidate', 'sourcing'],
    summary:
      'Built in a one-day hackathon, then grown into LLM-powered auto-sourcing. A recruiter previews who would be added, refreshed or invited before anything is written, and the run finishes in the background.',
    facts: [
      { value: '4,600+', label: 'lines in a one-day hackathon, across 37 files' },
      { value: '200', label: 'max candidates per background run' },
      { value: '3', label: 'match groups: strong, close, AI-inferred' },
    ],
    stack: ['Next.js', 'Redux Toolkit', 'LLM skill inference', 'Jest'],
  },
  {
    id: 'support',
    where: 'Customer support',
    when: '2026',
    title: ['AI support agent', 'with a human fallback'],
    summary:
      'A complete AI support platform serving 4 products: NestJS + Prisma backend, a React 19 agent console, and a chat widget published to npm. Every question takes the cheapest layer that can answer it, and anything uncertain goes to a human.',
    facts: [
      { value: '25', label: 'REST endpoints + a Socket.IO real-time gateway' },
      { value: '1024-d', label: 'embeddings in pgvector for retrieval' },
      { value: '10', label: 'schema migrations, NVIDIA NIM or OpenAI swappable' },
    ],
    stack: ['NestJS', 'Prisma', 'pgvector', 'React 19', 'Socket.IO', 'npm'],
  },
  {
    id: 'interview',
    where: 'Voice AI',
    when: '2026',
    title: ['AI interviewer', '& proctoring'],
    summary:
      'Voice-bot interviews in many languages, and the integrity layer around them: detection of AI-written answers, a second voice in the room, 360° room scans, all folded into one trust score that reviewers watch beside the recording.',
    facts: [
      { value: '3', label: 'speech-to-text engines: Sarvam, Azure, GPT-4o-transcribe' },
      { value: '360°', label: 'room scans, reviewed in a recording-synced room' },
    ],
    stack: ['React', 'Agora RTC', 'Speech-to-text', 'LLM prompts'],
  },
  {
    id: 'commerce',
    where: 'E-commerce',
    when: '2025–26',
    title: ['Prakritify', 'healthcare commerce'],
    summary:
      'Led a healthcare e-commerce platform across storefront, admin and backend. Secured every endpoint and built transaction-safe checkout: variant pricing, coupons and campaigns, payments and refunds.',
    facts: [
      { value: '98', label: 'API endpoints behind JWT rotation, RBAC and rate limits' },
      { value: '22', label: 'Prisma data models, 8 migrations' },
      { value: '8', label: 'production features across 3 codebases' },
    ],
    stack: ['Next.js', 'NestJS', 'Prisma 6', 'PostgreSQL', 'Razorpay'],
  },
];

export interface Role {
  from: string;
  to: string;
  company: string;
  role: string;
  points: string[];
}

export const experience: Role[] = [
  {
    from: 'May 2026',
    to: 'Now',
    company: 'Unberry',
    role: 'Software Developer, AI hiring platform',
    points: [
      'Across the ATS, AI interview tool, assessment centre, client dashboards and the support suite.',
      'AI candidate sourcing, explainable matching, the support agent, and AI interview proctoring.',
      'Hiring automation: email, SMS and WhatsApp outreach sequences, offer and form builders, PII retention, GA4 funnels.',
    ],
  },
  {
    from: 'Oct 2025',
    to: 'Apr 2026',
    company: 'Ridipt Technologies',
    role: 'Software Developer Intern',
    points: [
      'Prakritify, healthcare e-commerce: 8 production features across storefront, admin and backend.',
      'Defense-in-depth security across 98 endpoints; transaction-safe checkout on 22 Prisma models.',
    ],
  },
  {
    from: '2022',
    to: '2026',
    company: 'Bennett University',
    role: 'B.Tech, Computer Science Engineering · CGPA 8.5',
    points: ['Alongside: lead frontend developer at Skill Guru Foundation, and the Tarunya storefront.'],
  },
];

export interface Project {
  name: string;
  /** Used at poster size in the reel. */
  short?: string;
  /** Gets a full screen in the reel. Needs an image and a live link. */
  featured?: boolean;
  year: string;
  kind: string;
  stack: string[];
  image?: string;
  /** Shown instead of links when the project is no longer online. */
  status?: string;
  href?: string;
  repo?: string;
}

export const projects: Project[] = [
  {
    name: 'Margin',
    featured: true,
    year: '2026',
    kind: 'AI reader that cites the exact sentence behind every answer, by text or voice',
    stack: ['React 19', 'Gemini API', 'Groq Whisper + Orpheus', 'pdf.js'],
    image: '/margin-reader.jpg',
    href: 'https://readwithmargin.vercel.app',
    repo: 'https://github.com/saksham2602/margin',
  },
  {
    name: 'HG-1 by Meniscus',
    short: 'HG-1',
    featured: true,
    year: '2026',
    kind: 'Concept launch site for a controller modelled in code, driven live by your own gamepad',
    stack: ['three.js', 'React Three Fiber', 'Gamepad API', 'WebGL shaders'],
    image: '/hg1-meniscus.jpg',
    href: 'https://hg1-meniscus.vercel.app',
    repo: 'https://github.com/saksham2602/meniscus-hg1',
  },
  {
    name: 'Tarunya',
    featured: true,
    year: '2026',
    kind: 'Custom storefront, accounts and admin for a family clothing label',
    stack: ['Next.js 16', 'Express', 'Prisma', 'PostgreSQL'],
    image: '/tarunya-store.jpg',
    href: 'https://tarunya-store.vercel.app',
  },
  {
    name: 'LinkedIn AI Agent',
    year: '2026',
    kind: 'LangGraph agent, 10+ nodes, LLM-as-judge on 5 metrics',
    stack: ['LangGraph', 'LangChain', 'Ollama', 'Neon'],
    href: 'https://linkedinpostgenerator-langgraph.onrender.com/',
    repo: 'https://github.com/saksham2602/LinkedInPostGenerator-LangGraph',
  },
  {
    name: 'JARVIS',
    year: '2025',
    kind: 'Voice and gesture YouTube assistant, 95% command accuracy',
    stack: ['TensorFlow', 'Keras', 'MediaPipe', 'OpenCV'],
    image: '/unnamed.webp',
    repo: 'https://github.com/saksham2602/JARVIS---Youtube-Assistant',
  },
  {
    name: 'ConnectLive',
    year: '',
    kind: 'Peer-to-peer video calls with screen share and chat',
    stack: ['WebRTC', 'Socket.IO', 'React', 'Node.js'],
    image: '/Screenshot 2025-07-27 125746.png',
    href: 'https://webrtc-frontend-yduf.onrender.com/',
    repo: 'https://github.com/saksham2602/ConnectLive',
  },
  {
    name: 'Green Thumb',
    year: '2025',
    kind: 'Region-specific plant care platform',
    stack: ['React', 'Node.js', 'MySQL', 'Tailwind'],
    image: '/Screenshot 2025-07-26 182920.png',
    href: 'https://greenth.netlify.app',
    repo: 'https://github.com/saksham2602/Green-Thumb',
  },
];

export const stack = {
  'AI & LLMs': ['RAG', 'pgvector', 'Embeddings', 'LangGraph', 'LangChain', 'OpenAI', 'Claude', 'Gemini', 'NVIDIA NIM', 'Ollama', 'Speech-to-text', 'TensorFlow'],
  Frontend: ['React', 'Next.js', 'TypeScript', 'Redux Toolkit', 'React Query', 'Tailwind', 'Framer Motion'],
  'Backend & data': ['NestJS', 'Node.js', 'Prisma', 'PostgreSQL', 'MongoDB', 'Socket.IO', 'Python'],
  Tooling: ['Docker', 'Git', 'Bitbucket Pipelines', 'Jest', 'Vitest', 'GA4'],
};

export const services = [
  {
    title: 'AI features',
    poster: 'AI FEATURES', // set in the capitals of lib/letters.ts
    proof: { label: 'See the AI systems', href: '#work' },
    body: 'Support agents, RAG over your own documents, LLM matching and scoring, speech-to-text. With guardrails, a human fallback, and a provider you can swap.',
  },
  {
    title: 'Full-stack products',
    poster: 'FULL-STACK',
    proof: { label: 'See Prakritify', href: '#work' },
    body: 'Next.js and NestJS apps on Prisma and PostgreSQL, from schema to deploy: auth, payments, dashboards, real-time.',
  },
  {
    title: 'Storefronts',
    poster: 'STOREFRONTS',
    proof: { label: 'See Tarunya', href: '#projects' },
    body: 'Custom storefronts and Shopify: catalogues, customer accounts, checkout, payment gateways, and the admin to run it all.',
  },
];
