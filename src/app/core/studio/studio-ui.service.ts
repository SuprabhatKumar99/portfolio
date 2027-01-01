import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { StudioProject, STUDIO_PROJECTS } from '../../data/studio.data';
import { wrapIndex } from './studio.logic';

export interface FloatingPreviewState {
  visible: boolean;
  image: string | null;
  x: number;
  y: number;
}

@Injectable({
  providedIn: 'root'
})
export class StudioUiService {
  private readonly platformId = inject(PLATFORM_ID);
  private audioCtx: AudioContext | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  public readonly sfxEnabled = signal(false);
  public readonly ready = signal(false);
  public readonly preloaderDone = signal(false);

  public readonly activeProject = signal<StudioProject | null>(null);
  public readonly drawerOpen = signal(false);
  public readonly resumeOpen = signal(false);
  public readonly cmdOpen = signal(false);
  public readonly cliOpen = signal(false);
  public readonly mobileMenuOpen = signal(false);

  public readonly toastMessage = signal('');
  public readonly toastVisible = signal(false);

  public readonly floatingPreview = signal<FloatingPreviewState>({
    visible: false,
    image: null,
    x: -500,
    y: -500
  });

  public toggleSfx(): void {
    this.sfxEnabled.update(v => !v);
    if (this.sfxEnabled()) {
      this.playTick(680, 0.05);
      this.showToast('Tactile audio ON');
    } else {
      this.showToast('Tactile audio OFF');
    }
  }

  public playTick(freq = 560, duration = 0.04): void {
    if (!this.sfxEnabled() || !isPlatformBrowser(this.platformId)) return;
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtor();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.035, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch {
      // silently ignore audio failures
    }
  }

  public showToast(message: string): void {
    this.toastMessage.set(message);
    this.toastVisible.set(true);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastVisible.set(false);
    }, 2400);
  }

  public copyText(text: string, label: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => {
          this.playTick(720, 0.05);
          this.showToast(label);
        },
        () => {
          this.fallbackCopy(text, label);
        }
      );
    } else {
      this.fallbackCopy(text, label);
    }
  }

  private fallbackCopy(text: string, label: string): void {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      this.playTick(720, 0.05);
      this.showToast(label);
    } catch {
      this.showToast('Copy unavailable');
    }
  }

  public openCaseDrawer(projectId: string): void {
    const proj = STUDIO_PROJECTS.find(p => p.id === projectId);
    if (!proj) return;
    this.playTick(600, 0.04);
    this.hideFloatingPreview();
    this.activeProject.set(proj);
    this.drawerOpen.set(true);
    this.syncBodyScroll();
  }

  public closeCaseDrawer(): void {
    this.drawerOpen.set(false);
    setTimeout(() => {
      if (!this.drawerOpen()) {
        this.activeProject.set(null);
      }
    }, 320);
    this.syncBodyScroll();
  }

  public stepDrawer(delta: number): void {
    const current = this.activeProject();
    if (!current) return;
    const idx = STUDIO_PROJECTS.findIndex(p => p.id === current.id);
    const nextIdx = wrapIndex(idx, delta, STUDIO_PROJECTS.length);
    this.playTick(delta > 0 ? 580 : 480, 0.035);
    this.activeProject.set(STUDIO_PROJECTS[nextIdx]);
  }

  public openResume(): void {
    this.playTick(560, 0.04);
    this.resumeOpen.set(true);
    this.syncBodyScroll();
  }

  public closeResume(): void {
    this.resumeOpen.set(false);
    this.syncBodyScroll();
  }

  public openCmd(): void {
    this.playTick(620, 0.04);
    this.cmdOpen.set(true);
    this.syncBodyScroll();
  }

  public closeCmd(): void {
    this.cmdOpen.set(false);
    this.syncBodyScroll();
  }

  public openCli(): void {
    this.playTick(560, 0.04);
    this.cliOpen.set(true);
    this.syncBodyScroll();
  }

  public closeCli(): void {
    this.cliOpen.set(false);
    this.syncBodyScroll();
  }

  public openMobileMenu(): void {
    this.playTick(520, 0.03);
    this.mobileMenuOpen.set(true);
    this.syncBodyScroll();
  }

  public closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
    this.syncBodyScroll();
  }

  public closeAllOverlays(): void {
    this.drawerOpen.set(false);
    this.resumeOpen.set(false);
    this.cmdOpen.set(false);
    this.cliOpen.set(false);
    this.mobileMenuOpen.set(false);
    this.syncBodyScroll();
  }

  public showFloatingPreview(image: string | null, x: number, y: number): void {
    if (!image) {
      this.hideFloatingPreview();
      return;
    }
    this.floatingPreview.set({ visible: true, image, ...this.clampPreviewPos(x, y) });
  }

  public moveFloatingPreview(x: number, y: number): void {
    const curr = this.floatingPreview();
    if (!curr.visible) return;
    this.floatingPreview.set({ ...curr, ...this.clampPreviewPos(x, y) });
  }

  private clampPreviewPos(x: number, y: number): { x: number; y: number } {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const h = typeof window !== 'undefined' ? window.innerHeight : 900;
    const previewW = 340;
    const offset = 52;
    const px = x + offset + previewW > w - 16 ? Math.max(16, x - offset - previewW) : x + offset;
    const py = Math.min(Math.max(120, y), Math.max(120, h - 120));
    return { x: px, y: py };
  }

  public hideFloatingPreview(): void {
    this.floatingPreview.update(curr => ({ ...curr, visible: false }));
  }

  private syncBodyScroll(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const locked =
      this.drawerOpen() ||
      this.resumeOpen() ||
      this.cmdOpen() ||
      this.cliOpen() ||
      this.mobileMenuOpen();
    document.body.style.overflow = locked ? 'hidden' : '';
  }
}
