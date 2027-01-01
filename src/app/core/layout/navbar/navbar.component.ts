import {
  Component,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ThemeService } from '../../theme/theme.service';
import { StudioUiService } from '../../studio/studio-ui.service';
import { STUDIO_PROFILE, StudioTheme, THEME_LABELS } from '../../../data/studio.data';
import { formatIstClock } from '../../studio/studio.logic';

interface NavAnchor {
  label: string;
  num: string;
  sectionId: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header
      class="fixed top-0 left-0 right-0 z-50 h-16 hairline-b backdrop-blur-md transition-colors duration-300"
      style="background-color: var(--glass);">
      <div class="max-w-[1440px] mx-auto h-full px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
        <!-- Brand Mark -->
        <a
          routerLink="/"
          (click)="scrollTop($event)"
          class="flex items-center gap-2 shrink-0 group focus:outline-none min-w-0"
          aria-label="Portfolio Home">
          <span
            class="w-2.5 h-2.5 rounded-full shrink-0 transition-transform group-hover:scale-125"
            style="background-color: var(--accent);">
          </span>
          <span class="font-syne font-bold text-xs sm:text-[15px] tracking-tight whitespace-nowrap hidden sm:inline">
            {{ profile.shortName }}
          </span>
          <span class="font-syne font-bold text-xs tracking-tight whitespace-nowrap sm:hidden">
            {{ profile.compactName }}
          </span>
        </a>

        <!-- Desktop Navigation Links -->
        <nav class="hidden xl:flex items-center gap-6" aria-label="Primary Navigation">
          @for (item of navItems; track item.sectionId) {
            <a
              [href]="'#' + item.sectionId"
              (click)="goToSection($event, item.sectionId)"
              class="text-xs font-mono-tech uppercase tracking-[0.14em] transition-opacity hover:opacity-100 whitespace-nowrap"
              style="color: var(--fg-muted);">
              <span style="color: var(--accent);">{{ item.num }}</span> {{ item.label }}
            </a>
          }
        </nav>

        <!-- Right Controls -->
        <div class="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <!-- Live IST Clock -->
          <div
            class="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full hairline-all font-mono-tech text-[11px] whitespace-nowrap"
            style="color: var(--fg-muted);"
            aria-label="Current time in India Standard Time">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span id="live-clock">{{ clockText() }}</span>
          </div>

          <!-- 3 Theme Dots -->
          <div
            class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hairline-all"
            role="group"
            aria-label="Switch Art Direction Theme">
            <button
              type="button"
              (click)="selectTheme('noir')"
              class="theme-dot w-3.5 h-3.5 rounded-full bg-[#FF4D00] transition-transform hover:scale-125"
              [class.ring-2]="themeService.currentTheme() === 'noir'"
              [class.ring-offset-2]="themeService.currentTheme() === 'noir'"
              [class.ring-offset-black]="themeService.currentTheme() === 'noir'"
              [class.ring-white]="themeService.currentTheme() === 'noir'"
              title="Noir Studio Theme"
              aria-label="Noir Studio Theme">
            </button>
            <button
              type="button"
              (click)="selectTheme('alabaster')"
              class="theme-dot w-3.5 h-3.5 rounded-full bg-[#F4F3EE] border border-black/30 transition-transform hover:scale-125"
              [class.ring-2]="themeService.currentTheme() === 'alabaster'"
              [class.ring-offset-2]="themeService.currentTheme() === 'alabaster'"
              [class.ring-black]="themeService.currentTheme() === 'alabaster'"
              title="Alabaster Gallery Theme"
              aria-label="Alabaster Gallery Theme">
            </button>
            <button
              type="button"
              (click)="selectTheme('volt')"
              class="theme-dot w-3.5 h-3.5 rounded-full bg-[#C8FF00] transition-transform hover:scale-125"
              [class.ring-2]="themeService.currentTheme() === 'volt'"
              [class.ring-offset-2]="themeService.currentTheme() === 'volt'"
              [class.ring-offset-black]="themeService.currentTheme() === 'volt'"
              [class.ring-white]="themeService.currentTheme() === 'volt'"
              title="Kinetic Volt Theme"
              aria-label="Kinetic Volt Theme">
            </button>
          </div>

          <!-- SFX Toggle -->
          <button
            id="sfx-toggle"
            type="button"
            (click)="ui.toggleSfx()"
            class="hidden sm:inline-flex px-2.5 py-1.5 rounded-full hairline-all text-[11px] font-mono-tech uppercase tracking-wider hover:opacity-80 transition-opacity whitespace-nowrap"
            title="Toggle Tactile UI Sound Effects">
            SFX: <span id="sfx-state" class="ml-1">{{ ui.sfxEnabled() ? 'ON' : 'OFF' }}</span>
          </button>

          <!-- CV Trigger -->
          <button
            id="open-resume-btn"
            type="button"
            (click)="ui.openResume()"
            class="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-full hairline-all text-[11px] font-mono-tech uppercase hover:opacity-80 transition-opacity whitespace-nowrap"
            title="Open Resume Sheet">
            <span>CV</span>
          </button>

          <!-- CLI Trigger -->
          <button
            id="open-cli-btn"
            type="button"
            (click)="ui.openCli()"
            class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full hairline-all text-[11px] font-mono-tech uppercase hover:opacity-80 transition-opacity whitespace-nowrap"
            title="Open Interactive CLI">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>
            </svg>
            <span>CLI</span>
          </button>

          <!-- Command Palette Trigger -->
          <button
            id="open-cmd-btn"
            type="button"
            (click)="ui.openCmd()"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono-tech font-medium uppercase transition-transform active:scale-95 whitespace-nowrap"
            style="background-color: var(--accent); color: var(--accent-fg);"
            title="Command Palette (Ctrl/Cmd+K)"
            aria-label="Open Command Palette">
            <span>⌘K</span>
          </button>

          <!-- Mobile Menu Button -->
          <button
            id="mobile-menu-btn"
            type="button"
            (click)="ui.openMobileMenu()"
            class="xl:hidden p-2 rounded-full hairline-all"
            aria-label="Open Navigation Menu">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- MOBILE EDITORIAL MENU OVERLAY -->
    @if (ui.mobileMenuOpen()) {
      <div
        id="mobile-overlay"
        class="fixed inset-0 z-[55] flex flex-col justify-between p-6 backdrop-blur-xl animate-fadeIn"
        style="background-color: var(--glass);"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation">
        <div class="flex items-center justify-between">
          <span class="font-mono-tech text-xs uppercase tracking-widest" style="color: var(--accent);">Navigation</span>
          <button
            id="close-mobile-btn"
            type="button"
            (click)="ui.closeMobileMenu()"
            class="px-3 py-1.5 rounded-full hairline-all font-mono-tech text-xs uppercase">
            Close ✕
          </button>
        </div>

        <nav class="flex flex-col gap-4 font-syne font-extrabold text-4xl uppercase tracking-tight">
          @for (item of navItems; track item.sectionId) {
            <a
              [href]="'#' + item.sectionId"
              (click)="goToSection($event, item.sectionId); ui.closeMobileMenu()"
              class="hover:opacity-70 transition-opacity">
              {{ item.num }} {{ item.label }}
            </a>
          }
        </nav>

        <div class="flex flex-wrap gap-2 pt-6 hairline-t font-mono-tech text-xs uppercase">
          <button
            type="button"
            (click)="ui.closeMobileMenu(); ui.openResume()"
            class="px-4 py-2 rounded-full hairline-all">
            View CV
          </button>
          <button
            type="button"
            (click)="ui.closeMobileMenu(); ui.openCli()"
            class="px-4 py-2 rounded-full hairline-all">
            Open CLI
          </button>
          <button
            type="button"
            (click)="ui.closeMobileMenu(); ui.openCmd()"
            class="px-4 py-2 rounded-full font-medium"
            style="background-color: var(--accent); color: var(--accent-fg);">
            Command ⌘K
          </button>
        </div>
      </div>
    }
  `
})
export class NavbarComponent implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  public readonly themeService = inject(ThemeService);
  public readonly ui = inject(StudioUiService);
  public readonly profile = STUDIO_PROFILE;

  public readonly clockText = signal('--:--:-- IST');
  public readonly navItems: NavAnchor[] = [
    { num: '01', label: 'Work', sectionId: 'work' },
    { num: '02', label: 'Stack', sectionId: 'capabilities' },
    { num: '03', label: 'Systems', sectionId: 'architecture' },
    { num: '04', label: 'About', sectionId: 'about' },
    { num: '05', label: 'Contact', sectionId: 'contact' }
  ];

  private clockTimer: ReturnType<typeof setInterval> | null = null;

  public ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.clockText.set(formatIstClock());
      this.clockTimer = setInterval(() => {
        this.clockText.set(formatIstClock());
      }, 1000);
    }
  }

  public ngOnDestroy(): void {
    if (this.clockTimer) clearInterval(this.clockTimer);
  }

  public selectTheme(theme: StudioTheme): void {
    this.themeService.setTheme(theme);
    this.ui.playTick(620, 0.04);
    this.ui.showToast(`${THEME_LABELS[theme]} theme`);
  }

  public scrollTop(e: Event): void {
    if (this.router.url === '/' || this.router.url.startsWith('/#')) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  public goToSection(e: Event, sectionId: string): void {
    e.preventDefault();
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
