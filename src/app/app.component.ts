import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './core/layout/navbar/navbar.component';
import { FooterComponent } from './core/layout/footer/footer.component';
import { ThemeService } from './core/theme/theme.service';
import { StudioUiService } from './core/studio/studio-ui.service';
import { CaseStudyDrawerComponent } from './shared/studio/case-study-drawer.component';
import { ResumeModalComponent } from './shared/studio/resume-modal.component';
import { CommandPaletteComponent } from './shared/studio/command-palette.component';
import { CliModalComponent } from './shared/studio/cli-modal.component';
import { ToastComponent } from './shared/studio/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    CaseStudyDrawerComponent,
    ResumeModalComponent,
    CommandPaletteComponent,
    CliModalComponent,
    ToastComponent
  ],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  public readonly themeService = inject(ThemeService);
  public readonly ui = inject(StudioUiService);

  public readonly scrollProgress = signal(0);
  public readonly loaderPct = signal(0);
  public readonly cursorLabel = signal('');
  public readonly cursorActive = signal(false);

  public cursorDotStyle = { transform: 'translate3d(-100px, -100px, 0)' };
  public cursorRingStyle = { transform: 'translate3d(-100px, -100px, 0)' };

  private loaderTimer: ReturnType<typeof setInterval> | null = null;
  private rafId: number | null = null;
  private targetX = -100;
  private targetY = -100;
  private ringX = -100;
  private ringY = -100;

  private readonly onMouseMove = (e: MouseEvent) => {
    this.targetX = e.clientX;
    this.targetY = e.clientY;
    this.cursorDotStyle = { transform: `translate3d(${e.clientX}px, ${e.clientY}px, 0)` };
    const hovered = (e.target as HTMLElement | null)?.closest?.('[data-cursor]') as HTMLElement | null;
    if (hovered) {
      this.cursorActive.set(true);
      this.cursorLabel.set(hovered.getAttribute('data-cursor') || '');
    } else {
      this.cursorActive.set(false);
      this.cursorLabel.set('');
    }
  };

  public ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.runPreloader();
    this.updateScrollProgress();

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (finePointer && !reduced) {
      document.addEventListener('mousemove', this.onMouseMove, { passive: true });
      const loop = () => {
        this.ringX += (this.targetX - this.ringX) * 0.16;
        this.ringY += (this.targetY - this.ringY) * 0.16;
        this.cursorRingStyle = { transform: `translate3d(${this.ringX}px, ${this.ringY}px, 0)` };
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }
  }

  public ngOnDestroy(): void {
    if (this.loaderTimer) clearInterval(this.loaderTimer);
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (isPlatformBrowser(this.platformId)) {
      document.removeEventListener('mousemove', this.onMouseMove);
    }
  }

  @HostListener('window:scroll')
  public onWindowScroll(): void {
    this.updateScrollProgress();
  }

  @HostListener('window:keydown', ['$event'])
  public onGlobalKeydown(e: KeyboardEvent): void {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (this.ui.cmdOpen()) {
        this.ui.closeCmd();
      } else {
        this.ui.openCmd();
      }
    } else if (e.key === 'Escape') {
      this.ui.closeAllOverlays();
    } else if (this.ui.drawerOpen()) {
      if (e.key === 'ArrowLeft') this.ui.stepDrawer(-1);
      if (e.key === 'ArrowRight') this.ui.stepDrawer(1);
    }
  }

  private runPreloader(): void {
    const params = new URLSearchParams(window.location.search);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (params.get('autostart') === '1' || reduced) {
      this.loaderPct.set(100);
      this.ui.preloaderDone.set(true);
      this.ui.ready.set(true);
      return;
    }

    let pct = 0;
    this.loaderTimer = setInterval(() => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 24) + 18);
      this.loaderPct.set(pct);
      if (pct >= 100) {
        if (this.loaderTimer) clearInterval(this.loaderTimer);
        setTimeout(() => {
          this.ui.preloaderDone.set(true);
          this.ui.ready.set(true);
        }, 120);
      }
    }, 45);
  }

  private updateScrollProgress(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const h = document.documentElement;
    const max = h.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    this.scrollProgress.set(pct);
  }
}
