// All portfolio content, taken from the resume folder
import kalaaxImg from '@/assets/work/kalaax.webp';
import parakhImg from '@/assets/work/parakh.webp';
import mentifyImg from '@/assets/work/mentify.webp';
import blenndoImg from '@/assets/work/blenndo.webp';
import gliderImg from '@/assets/work/glider.webp';

export const person = {
  name: 'Vivek Vishwakarma',
  short: 'Vivek.V',
  email: 'vivekvish0134@gmail.com',
  github: 'https://github.com/VivekGits7',
  linkedin: 'https://www.linkedin.com/in/vivek-vishwakarma-',
  resume: '/Vivek_Vishwakarma_Resume.pdf',
  meta: [
    ['AI Engineer', '& Tech Lead'],
    ['Based in', 'Jabalpur, India'],
    ['Clients in India, Germany,', 'Egypt and the UAE'],
  ],
  intro:
    'I build AI products that run in production: an answer sheet grader, voice and WhatsApp agents, and marketplaces that search millions of parts in two languages.',
};

export type Project = {
  slug: string;
  name: string;
  what: string;
  kind: string;
  figure: string;
  caption: string;
  tags: string[];
  link?: { label: string; href: string };
  image?: string;
  built: string[];
  // Your own write-up for the project page: what was hard, what you learned. Each entry is one section.
  notes?: { heading: string; body: string }[];
};

export const projects: Project[] = [
  {
    slug: 'kalaax',
    name: 'Kalaax',
    what: 'Auto-parts and tyre marketplace',
    kind: 'Client, Egypt',
    figure: '98%',
    caption: 'search accuracy across millions of parts, in Arabic and English. I led the backend for buyers, sellers and admins.',
    tags: ['Marketplace', 'Search', 'Payments'],
    link: { label: 'kalaax.com', href: 'https://kalaax.com/en' },
    image: kalaaxImg,
    built: [
      'Architected and led the marketplace backend for buyers, sellers and admins',
      'Made millions of parts searchable in Arabic and English at 98% accuracy',
      'Matched slang names and OEM codes with embeddings to find the exact part',
      'Built Paymob card and cash-on-delivery checkout with refunds, payouts, commission and promos',
      'Connected Bosta delivery tracking and English and Arabic VAT invoices',
    ],
  },
  {
    slug: 'parakh-ai',
    name: 'Parakh AI',
    what: 'Handwritten answer sheet evaluator',
    kind: 'Kuberya product',
    figure: '30 min',
    caption: 'to grade 200 handwritten answer sheets, at 95% agreement with teachers in Hindi and English. Over 2,00,000 pilot questions.',
    tags: ['Vision', 'Grading', 'Insights'],
    link: { label: 'parakh-ai.com', href: 'https://www.parakh-ai.com' },
    image: parakhImg,
    built: [
      'Built an AI grading system that evaluates 200 handwritten papers in 30 minutes',
      'Hit 95% accuracy against human evaluators in Hindi and English, over 2,00,000 pilot questions',
      'Added exam paper generation and live per-class insights for teachers',
    ],
  },
  {
    slug: 'mentify-ai',
    name: 'Mentify AI',
    what: 'Marketplace of personal AI mentors',
    kind: 'Client',
    figure: '6 mentors',
    caption: 'AI personas with memory and trial chats, plus 2-minute generated videos and crypto payouts.',
    tags: ['Multi-agent', 'Video', 'Payouts'],
    link: { label: 'mentify-ai.com', href: 'https://www.mentify-ai.com' },
    image: mentifyImg,
    built: [
      'Extended a multi-agent mentor platform of 6 personas with memory and trial chats',
      'Improved multi-level commissions, revenue-share pools and monthly payouts',
      "Built a pipeline on Google's generation models for seamless 2-minute videos",
      'Integrated MamoPay cards and CoinPayments crypto for payments and bulk payouts',
    ],
  },
  {
    slug: 'dinevoiceai',
    name: 'DineVoiceAI',
    what: 'Real-time voice ordering for restaurants',
    kind: 'Kuberya product',
    figure: '200 ms',
    caption: 'speech-to-speech ordering. The pilot cut operating costs around 20% and lifted ratings a full star.',
    tags: ['Voice', 'Realtime', 'Hospitality'],
    built: [
      'Built a speech-to-speech ordering agent at 200 ms latency, with a touch-free dynamic UI',
      'Cut restaurant operating costs around 20% and lifted ratings a full star in the pilot',
    ],
  },
  {
    slug: 'jan-seva',
    name: 'Jan Seva',
    what: 'Citizen complaint bot for MLAs',
    kind: 'Kuberya product',
    figure: '10,000+',
    caption: 'citizens answered on WhatsApp, with 1,000+ tickets resolved and replies 25% faster. Tough cases go to staff.',
    tags: ['WhatsApp', 'Agents', 'Civic'],
    built: [
      'Built the WhatsApp AI agent that answers citizens and hands tough cases to staff',
      'Scaled to 10,000+ users and 1,000+ tickets resolved, cutting response time by 25%',
    ],
  },
  {
    slug: 'sonak-saarthi',
    name: 'Sonak Saarthi',
    what: 'WhatsApp car sales agent',
    kind: 'Kuberya product',
    figure: 'Text or voice',
    caption: 'test drive bookings for several car brands. Buyers browse carousels in chat; each lead reaches the seller as a photo card.',
    tags: ['WhatsApp', 'Voice', 'Sales'],
    link: { label: 'Try on WhatsApp', href: 'https://wa.me/message/QREMZRALOOEXD1?src=qr' },
    built: [
      'Built a WhatsApp car sales agent for multiple brands',
      'Booked test drives by text or voice and sent each lead to the seller as a photo card',
      'Added WhatsApp carousels so buyers can browse cars right inside the chat',
    ],
  },
  {
    slug: 'blenndo',
    name: 'Blenndo',
    what: 'AI study tools and a health chatbot',
    kind: 'Client',
    figure: 'Two apps',
    caption: 'one turns answers into flashcards, mind maps and quizzes; Ask Blenndo answers ADHD and headache questions.',
    tags: ['Education', 'Health', 'Credits'],
    link: { label: 'learn.blenndo.com', href: 'https://learn.blenndo.com' },
    image: blenndoImg,
    built: [
      'Helped students brainstorm, explore concepts, take quizzes and plan tasks with AI',
      'Turned answers into flashcards, mind maps and PDFs, with matching YouTube videos',
      'Built Razorpay credit plans and organisation accounts with custom credits',
      'Shipped Ask Blenndo, a health chatbot that answers ADHD and headache questions',
    ],
  },
  {
    slug: 'glider',
    name: 'Glider',
    what: 'Open-source dictation app',
    kind: 'Personal, open source',
    figure: '95%',
    caption: 'word accuracy, fully offline. Rust and Tauri, 20+ local models, read-aloud and one-key rewrites.',
    tags: ['Rust', 'Tauri', 'Local LLM'],
    link: { label: 'GitHub', href: 'https://github.com/VivekGits7/Glider' },
    image: gliderImg,
    built: [
      'Built a fast Rust and Tauri open-source app that dictates offline at 95% word accuracy',
      'Added read-aloud for selected text and one-key Polish rewrites on a local LLM',
      'Picked the best local model per task from 20+ options, with RAM checks for LLMs',
      'Gave each model its own process to free RAM when idle, on macOS, Windows and Linux',
    ],
  },
];

export const experience = [
  {
    title: 'Kuberya AI Solutions',
    role: 'Backend Engineer & Tech Lead',
    when: 'Sep 2025 to now, Jabalpur',
    body: 'Joined as a backend developer and was promoted to tech lead six months later. I design FastAPI backends with LLMs on top for clients in India, Germany, Egypt and the UAE, and mentor engineers and interns on AI work and code reviews.',
    list: ['Multi-agent systems', 'RAG and multilingual search', 'Voice and WhatsApp agents', 'Payments, payouts and invoices', 'Code reviews and mentoring'],
  },
  {
    title: 'HulkHire Tech',
    role: 'Java Developer Trainee',
    when: 'Aug to Sep 2025, Hyderabad',
    body: 'Built Stripe payment microservices on AWS with Java and Spring Boot.',
    list: ['Spring Boot', 'Stripe payments', 'AWS', 'Microservices'],
  },
  {
    title: 'B.Tech, Electronics & Communication',
    role: 'Baderia Global Institute of Engineering and Management',
    when: '2021 to 2025, Jabalpur',
    body: 'Since graduating I keep learning in public: agentic AI and agent skills now, machine learning next.',
    list: ['Agentic AI, Andrew Ng', 'Agent Skills and Tools, Anthropic', 'ML Specialization, in progress'],
  },
];

export const stack = [
  ['Agents and LLMs', 'Multi-agent orchestration, RAG, fine-tuning, tools, memory, MCP, agent-to-agent. OpenAI, Gemini and Anthropic models. LangChain, LangGraph, LlamaIndex, LangMem.'],
  ['Voice and multimodal', 'Realtime streaming, speech-to-text to LLM to text-to-speech pipelines, FFmpeg, image and video generation.'],
  ['LLMOps', 'Guardrails, prompt caching, cost and latency tuning, prompt-injection defense, evals with DeepEval, tracing with Langfuse.'],
  ['Backend', 'Python, FastAPI, Pydantic, Pytest, REST, WebSockets, webhooks, Kafka, schedulers, n8n, Meta apps. Java with Spring Boot.'],
  ['Data and search', 'PostgreSQL, pgvector, MySQL, MongoDB, Elasticsearch, Redis.'],
  ['Cloud and DevOps', 'AWS (EC2, RDS, S3, Secrets Manager, CloudWatch), Docker, CI/CD, Caddy, Vercel. Grafana, Loki, Prometheus, Jaeger.'],
  ['Security', 'JWT, OAuth2, RBAC, HMAC webhook checks, rate limiting, secrets management, encryption.'],
  ['Frontend', 'React, Next.js, TypeScript, Tailwind CSS.'],
] as const;
