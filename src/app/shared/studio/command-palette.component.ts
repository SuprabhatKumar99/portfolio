import {
  Component,
  ElementRef,
  ViewChild,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { STUDIO_PROJECTS, StudioTheme } from '../../data/studio.data';
import { CommandItem, filterCommands } from '../../core/studio/studio.logic';
import { StudioUiService } from '../../core/studio/studio-ui.service';
import { ThemeService } from '../../core/theme/theme.service';

@Component({
  selector: 'app-command-palette',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (ui.cmdOpen()) {
      <div
        id="cmd-modal"
        class="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        (click)="onBackdropClick($event)">
        <div
          class="w-full max-w-xl rounded-2xl hairline-all shadow-2xl overflow-hidden"
          style="background-color: var(--bg);">
          <div class="flex items-center gap-3 px-5 py-4 hairline-b">
            <svg class="w-4 h-4 shrink-0" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              #cmdInput
              id="cmd-input"
              type="text"
              [ngModel]="query()"
              (ngModelChange)="query.set($event)"
              placeholder="Jump to work, switch theme, open CV or CLI..."
              class="w-full bg-transparent outline-none text-sm font-mono-tech placeholder:opacity-50"
              style="color: var(--fg);"
              aria-label="Search commands" />
            <button
              id="close-cmd-btn"
              type="button"
              (click)="ui.closeCmd()"
              class="px-2.5 py-1 rounded-full hairline-all font-mono-tech text-[10px] uppercase shrink-0">
              Esc
            </button>
          </div>

          <div class="max-h-[55vh] overflow-y-auto p-2">
            @if (filtered().length === 0) {
              <div class="px-4 py-8 text-center font-mono-tech text-xs" style="color: var(--fg-muted);">
                No matching commands for "{{ query() }}".
              </div>
            } @else {
              @for (item of filtered(); track item.id) {
                <button
                  type="button"
                  (click)="execute(item)"
                  class="w-full text-left px-4 py-3 rounded-xl flex items-center justify-between gap-4 hover:opacity-90 transition-colors"
                  [style.background-color]="'transparent'"
                  onmouseenter="this.style.backgroundColor='var(--bg-elevated)'"
                  onmouseleave="this.style.backgroundColor='transparent'">
                  <div class="min-w-0">
                    <div class="font-medium text-sm truncate">{{ item.label }}</div>
                    <div class="text-xs truncate" style="color: var(--fg-muted);">{{ item.subtitle }}</div>
                  </div>
                  <span
                    class="font-mono-tech text-[10px] uppercase tracking-widest shrink-0"
                    style="color: var(--accent);">
                    {{ item.group }}
                  </span>
                </button>
              }
            }
          </div>
        </div>
      </div>
    }
  `
})
export class CommandPaletteComponent {
  @ViewChild('cmdInput') cmdInput?: ElementRef<HTMLInputElement>;

  public readonly ui = inject(StudioUiService);
  private readonly themeService = inject(ThemeService);
  private readonly router = inject(Router);

  public readonly query = signal('');

  private readonly allCommands: CommandItem[] = [
    { id: 'nav-work', label: '01 Featured Projects', group: 'Navigation', subtitle: 'Browse projects index & gallery', keywords: 'projects archive' },
    { id: 'nav-stack', label: '02 Technical Skills', group: 'Navigation', subtitle: 'Explore interactive stack inspector', keywords: 'skills stack tech' },
    { id: 'nav-arch', label: '03 System Architecture', group: 'Navigation', subtitle: 'Inspect Support Bot, RicozKnow & AAMTS diagrams', keywords: 'architecture diagrams' },
    { id: 'nav-about', label: '04 About & Experience', group: 'Navigation', subtitle: 'Bio, philosophies, internships & education', keywords: 'about bio education' },
    { id: 'nav-contact', label: '05 Contact', group: 'Navigation', subtitle: 'Contact form & social links', keywords: 'email contact' },
    { id: 'theme-noir', label: 'Noir Studio Theme', group: 'Theme', subtitle: 'Signal orange on deep obsidian', keywords: 'dark orange noir' },
    { id: 'theme-alabaster', label: 'Alabaster Gallery Theme', group: 'Theme', subtitle: 'Cobalt blue on warm paper', keywords: 'light paper white alabaster' },
    { id: 'theme-volt', label: 'Kinetic Volt Theme', group: 'Theme', subtitle: 'Electric lime on carbon black', keywords: 'dark lime neon volt' },
    { id: 'action-cv', label: 'Open Resume Preview', group: 'Actions', subtitle: 'Quick preview & PDF download', keywords: 'resume cv pdf' },
    { id: 'action-cli', label: 'Run Interactive CLI', group: 'Actions', subtitle: 'Launch SUPRABHAT.SYS console', keywords: 'terminal console cli' },
    { id: 'action-sfx', label: 'Toggle Tactile Audio (SFX)', group: 'Actions', subtitle: 'Enable or mute subtle Web Audio clicks', keywords: 'sound audio sfx' },
    ...STUDIO_PROJECTS.map<CommandItem>(p => ({
      id: `proj:${p.id}`,
      label: `${p.num} — ${p.title}`,
      group: 'Projects',
      subtitle: p.tagline,
      keywords: p.stack.join(' ')
    }))
  ];

  public readonly filtered = computed(() => filterCommands(this.allCommands, this.query()));

  constructor() {
    effect(() => {
      if (this.ui.cmdOpen()) {
        this.query.set('');
        setTimeout(() => this.cmdInput?.nativeElement?.focus(), 30);
      }
    });
  }

  public onBackdropClick(e: MouseEvent): void {
    if ((e.target as HTMLElement).id === 'cmd-modal') {
      this.ui.closeCmd();
    }
  }

  public execute(item: CommandItem): void {
    this.ui.closeCmd();
    if (item.id.startsWith('proj:')) {
      this.ui.openCaseDrawer(item.id.replace('proj:', ''));
      return;
    }
    switch (item.id) {
      case 'nav-work':
        this.jumpToSection('work');
        break;
      case 'nav-stack':
        this.jumpToSection('capabilities');
        break;
      case 'nav-arch':
        this.jumpToSection('architecture');
        break;
      case 'nav-about':
        this.jumpToSection('about');
        break;
      case 'nav-contact':
        this.jumpToSection('contact');
        break;
      case 'theme-noir':
      case 'theme-alabaster':
      case 'theme-volt':
        this.applyTheme(item.id.replace('theme-', '') as StudioTheme);
        break;
      case 'action-cv':
        this.ui.openResume();
        break;
      case 'action-cli':
        this.ui.openCli();
        break;
      case 'action-sfx':
        this.ui.toggleSfx();
        break;
    }
  }

  private applyTheme(theme: StudioTheme): void {
    this.themeService.setTheme(theme);
    this.ui.playTick(620, 0.04);
    this.ui.showToast(`Theme switched to ${theme.charAt(0).toUpperCase() + theme.slice(1)}`);
  }

  private jumpToSection(sectionId: string): void {
    const scroll = () => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    };
    if (this.router.url !== '/' && !this.router.url.startsWith('/#')) {
      void this.router.navigate(['/']).then(() => setTimeout(scroll, 80));
    } else {
      scroll();
    }
  }
}
