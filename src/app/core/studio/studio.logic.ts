import {
  ProjectFilter,
  StudioProject,
  StudioTheme,
  THEME_LABELS,
  THEME_ORDER
} from '../../data/studio.data';
import { PROFILE_DATA } from '../../data/profile';
import { SKILLS_DATA } from '../../data/skills';

export interface CommandItem {
  id: string;
  label: string;
  group: 'Navigation' | 'Theme' | 'Actions' | 'Projects';
  subtitle: string;
  keywords: string;
}

export interface CliResult {
  type: 'output' | 'clear' | 'open-resume' | 'cycle-theme' | 'error';
  lines: string[];
  nextTheme?: StudioTheme;
}

export function filterProjects(projects: StudioProject[], filter: ProjectFilter): StudioProject[] {
  if (filter === 'all') return projects;
  return projects.filter(p => p.cat === filter);
}

export function wrapIndex(current: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return ((current + delta) % length + length) % length;
}

export function nextThemeInCycle(current: StudioTheme): StudioTheme {
  const idx = THEME_ORDER.indexOf(current);
  return THEME_ORDER[(idx + 1) % THEME_ORDER.length];
}

export function validateContactForm(
  name: string,
  email: string,
  message: string
): { valid: boolean; error: string | null } {
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMessage = message.trim();

  if (!trimmedName || !trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.') || !trimmedMessage) {
    return {
      valid: false,
      error: 'Please complete your name, valid email, and message.'
    };
  }

  return { valid: true, error: null };
}

export function filterCommands(commands: CommandItem[], query: string): CommandItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return commands;
  return commands.filter(c =>
    `${c.label} ${c.subtitle} ${c.group} ${c.keywords}`.toLowerCase().includes(q)
  );
}

export function evaluateCliCommand(
  raw: string,
  projects: StudioProject[],
  currentTheme: StudioTheme
): CliResult {
  const cmd = raw.trim().toLowerCase();
  if (!cmd) {
    return { type: 'output', lines: [] };
  }

  switch (cmd) {
    case 'clear':
      return { type: 'clear', lines: [] };
    case 'help':
      return {
        type: 'output',
        lines: ['Commands: whoami, projects, stack, cv, theme, clear']
      };
    case 'whoami':
      return {
        type: 'output',
        lines: [`${PROFILE_DATA.name} — ${PROFILE_DATA.title}. ${PROFILE_DATA.tagline}`]
      };
    case 'projects':
      return {
        type: 'output',
        lines: projects.map(p => `${p.num} ${p.title} — ${p.tagline}`)
      };
    case 'stack':
      return {
        type: 'output',
        lines: SKILLS_DATA.slice(0, 4).map(
          g => `${g.title}: ${g.skills.map(s => s.name).slice(0, 4).join(', ')}`
        )
      };
    case 'cv':
      return {
        type: 'open-resume',
        lines: ['Opening Curriculum Vitae sheet...']
      };
    case 'theme': {
      const next = nextThemeInCycle(currentTheme);
      return {
        type: 'cycle-theme',
        nextTheme: next,
        lines: [`Switched theme to ${THEME_LABELS[next]}.`]
      };
    }
    default:
      return {
        type: 'error',
        lines: [`Unknown command: ${raw.trim()}. Type "help".`]
      };
  }
}

export function formatIstClock(date: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(date);
    return `${formatted} IST`;
  } catch {
    return `${date.toTimeString().slice(0, 8)} IST`;
  }
}
