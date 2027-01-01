import { PROFILE_DATA } from './profile';
import { PROJECTS_DATA } from './projects';
import { SKILLS_DATA } from './skills';
import { EXPERIENCE_DATA } from './experience';
import { EDUCATION_DATA } from './education';
import { SOCIAL_LINKS } from './social-links';

export type StudioTheme = 'noir' | 'alabaster' | 'volt';
export type ProjectFilter = 'all' | 'ai' | 'enterprise' | 'fullstack';
export type ArchiveView = 'index' | 'gallery';
export type BlueprintKey = 'ecommerce-rag' | 'ricozknow' | 'aamts-ble';

export interface StudioProject {
  id: string;
  num: string;
  title: string;
  tagline: string;
  cat: Exclude<ProjectFilter, 'all'>;
  catLabel: string;
  status: 'completed' | 'in-progress' | 'archived';
  image: string;
  heroImage: string;
  desc: string;
  problem: string;
  solution: string;
  architecture: string;
  challenges: string[];
  outcomes: string[];
  stack: string[];
  stackPreview: string[];
  categories: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export interface StackItem {
  name: string;
  level: number;
  tag: string;
  desc: string;
  targetProject: string;
}

export interface StackColumn {
  heading: string;
  items: StackItem[];
}

export interface Blueprint {
  key: BlueprintKey;
  tabLabel: string;
  label: string;
  title: string;
  desc: string;
  points: string[];
  tags: string[];
}

export const THEME_ORDER: readonly StudioTheme[] = ['noir', 'alabaster', 'volt'];

export const THEME_LABELS: Record<StudioTheme, string> = {
  noir: 'Noir Studio',
  alabaster: 'Alabaster Gallery',
  volt: 'Kinetic Volt'
};

export const STUDIO_PROFILE = {
  ...PROFILE_DATA,
  shortName: 'Suprabhat Kumar',
  compactName: 'S.C.B',
  githubHandle: '@SuprabhatKumar99',
  socialLinks: SOCIAL_LINKS,
  education: EDUCATION_DATA,
  experience: EXPERIENCE_DATA
} as const;

function mapProjectFilter(categories: string[]): Exclude<ProjectFilter, 'all'> {
  if (
    categories.some(c => {
      const lower = c.toLowerCase();
      return (
        lower.includes('agentic') ||
        lower.includes('ai agent') ||
        lower.includes('generative ai') ||
        lower.includes('rag') ||
        lower.includes('mcp')
      );
    })
  ) {
    return 'ai';
  }
  if (categories.some(c => c.toLowerCase().includes('enterprise') || c.toLowerCase().includes('iot') || c.toLowerCase().includes('distributed'))) {
    return 'enterprise';
  }
  return 'fullstack';
}

export const STUDIO_PROJECTS: StudioProject[] = PROJECTS_DATA.map((p, idx) => ({
  id: p.slug,
  num: String(idx + 1).padStart(2, '0'),
  title: p.title,
  tagline: p.tagline,
  cat: mapProjectFilter(p.category),
  catLabel: p.category.slice(0, 2).join(' / '),
  status: p.status,
  image: p.thumbnail,
  heroImage: p.heroImage ?? p.thumbnail,
  desc: p.description,
  problem: p.problem ?? '',
  solution: p.solution ?? '',
  architecture: p.architecture ?? '',
  challenges: p.challenges ?? [],
  outcomes: p.outcomes ?? [],
  stack: p.technologies.map(t => t.name),
  stackPreview: p.technologies.slice(0, 3).map(t => t.name),
  categories: p.category,
  githubUrl: p.githubUrl || undefined,
  liveUrl: p.liveUrl || undefined
}));

export const REEL_PROJECTS: StudioProject[] = STUDIO_PROJECTS;

function findProjectForSkill(skillName: string, fallbackId: string): string {
  const lower = skillName.toLowerCase();
  const match = STUDIO_PROJECTS.find(p =>
    p.stack.some(s => lower.includes(s.toLowerCase()) || s.toLowerCase().includes(lower.split(' ')[0]))
  );
  return match?.id ?? fallbackId;
}

export const STACK_COLUMNS: StackColumn[] = SKILLS_DATA.slice(0, 4).map((group, idx) => ({
  heading: `0${idx + 1} / ${group.title.toUpperCase()}`,
  items: group.skills.slice(0, 5).map(skill => ({
    name: skill.name,
    level: skill.level,
    tag: `${skill.yearsExperience}y • ${skill.level}%`,
    desc: group.description,
    targetProject: findProjectForSkill(skill.name, STUDIO_PROJECTS[0].id)
  }))
}));

export const BLUEPRINTS: Record<BlueprintKey, Blueprint> = {
  'ecommerce-rag': {
    key: 'ecommerce-rag',
    tabLabel: '01 Support AI / RAG',
    label: 'ARCHITECTURE 01 // E-COMMERCE SUPPORT BOT',
    title: 'Stateful LangGraph & pgvector RAG Workflow',
    desc: 'Customer Web Chat -> FastAPI Conversation API -> LangGraph Support Workflow -> Intent Classification -> RAG Retrieval / Deterministic Order Tools -> Response Generation -> PostgreSQL + pgvector persistence -> Escalation Engine -> Support Ticket -> SSE -> Agent Dashboard.',
    points: [
      'RAG over shipping policies, return policies, and FAQs using PostgreSQL with pgvector',
      'Deterministic order status, cancellation, return, and refund workflows with ownership checks',
      'Real-time customer and agent communication using Server-Sent Events (SSE)'
    ],
    tags: ['Python', 'FastAPI', 'LangChain', 'LangGraph', 'PostgreSQL', 'pgvector', 'SSE']
  },
  ricozknow: {
    key: 'ricozknow',
    tabLabel: '02 RicozKnow',
    label: 'ARCHITECTURE 02 // ENTERPRISE KNOWLEDGE',
    title: 'Multi-Tenant Knowledge Intelligence Platform',
    desc: 'Angular frontend -> Spring Boot REST API layer -> authentication and authorization -> multi-tenant knowledge management services -> PostgreSQL persistence -> Redis caching -> knowledge retrieval/search layer -> customer/support-facing knowledge delivery.',
    points: [
      'Multi-tenant application architecture keeping organizational knowledge isolated between tenants',
      'Role-based access control for administrators, knowledge managers, and support teams',
      'Redis caching and scalable retrieval built around Angular and Spring Boot'
    ],
    tags: ['Angular', 'TypeScript', 'Spring Boot', 'Java', 'PostgreSQL', 'Redis', 'JWT']
  },
  'aamts-ble': {
    key: 'aamts-ble',
    tabLabel: '03 AAMTS BLE',
    label: 'ARCHITECTURE 03 // REAL-TIME IOT ATTENDANCE',
    title: 'BLE Presence Verification & STOMP WebSockets',
    desc: 'Angular + Tailwind frontend -> Spring Boot REST API -> JWT authentication and RBAC -> academic management modules -> attendance session lifecycle -> BLE evidence verification -> PostgreSQL -> real-time REST snapshot + STOMP WebSocket updates -> faculty/student dashboards and attendance reports.',
    points: [
      'Backend validation for beacon, active session, registered device, section, timestamp, RSSI, duplicate, and replay attempts',
      'Scheduled attendance session lifecycle from SCHEDULED to OPEN to CLOSED',
      'Live monitoring via REST snapshots and STOMP WebSocket events with RBAC'
    ],
    tags: ['Angular', 'Spring Boot', 'Spring Security', 'WebSocket', 'BLE', 'PostgreSQL', 'Docker']
  }
};
