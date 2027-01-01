import {
  Component,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { REEL_PROJECTS } from '../../data/studio.data';
import { StudioUiService } from '../../core/studio/studio-ui.service';
import { wrapIndex } from '../../core/studio/studio.logic';
import { KineticDotFieldComponent } from './kinetic-dot-field.component';

@Component({
  selector: 'app-work-reel',
  standalone: true,
  imports: [CommonModule, KineticDotFieldComponent],
  template: `
    <div
      id="reel-stage"
      class="relative h-full flex flex-col justify-between overflow-hidden"
      style="background-color: var(--bg-elevated);"
      [class.reel-paused]="paused()"
      (mouseenter)="setPaused(true)"
      (mouseleave)="setPaused(false)">
      <app-kinetic-dot-field></app-kinetic-dot-field>

      <!-- Top Reel Meta -->
      <div
        class="relative z-10 px-6 pt-6 flex items-center justify-between text-[11px] font-mono-tech uppercase tracking-[0.16em]"
        style="color: var(--fg-muted);">
        <span class="inline-flex items-center gap-2">
          <span class="w-1.5 h-1.5 rounded-full" style="background-color: var(--accent);"></span>
          <span id="reel-status">{{ paused() ? 'Paused' : 'Live Work Reel' }}</span>
        </span>
        <span id="reel-counter">{{ formattedCounter() }}</span>
      </div>

      <!-- Featured Card -->
      <div class="relative z-10 px-6 my-auto py-5">
        @if (active(); as proj) {
          <div
            id="reel-card"
            role="button"
            tabindex="0"
            class="reel-img-wrap rounded-2xl overflow-hidden hairline-all shadow-2xl cursor-pointer group select-none block w-full text-left"
            style="background-color: var(--bg);"
            data-cursor="INSPECT"
            (pointerdown)="onPointerDown($event)"
            (pointerup)="onPointerUp($event)"
            (keydown.enter)="openActive()"
            (keydown.space)="$event.preventDefault(); openActive()"
            [attr.aria-label]="'Inspect ' + proj.title + ' case study'">
            <div class="relative aspect-[16/10] overflow-hidden bg-[#0B0F19] hairline-b">
              <img
                [src]="proj.image"
                [alt]="proj.title + ' interface showcase'"
                class="w-full h-full object-contain"
                draggable="false" />
              <div
                class="absolute top-3 left-3 px-2.5 py-1 rounded-full font-mono-tech text-[10px] uppercase backdrop-blur-md"
                style="background-color: rgba(8,8,10,0.78); color: #F4F4F0; border: 1px solid rgba(255,255,255,0.16);">
                {{ proj.catLabel }}
              </div>
              <div class="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5">
                @for (tech of proj.stackPreview; track $index) {
                  <span
                    class="px-2 py-0.5 rounded-full font-mono-tech text-[10px] backdrop-blur-md"
                    style="background-color: rgba(8,8,10,0.75); color: #F4F4F0; border: 1px solid rgba(255,255,255,0.14);">
                    {{ tech }}
                  </span>
                }
              </div>
            </div>
            <div class="p-5 flex items-end justify-between gap-4">
              <div>
                <h2 id="reel-title" class="font-syne font-extrabold text-xl sm:text-2xl uppercase tracking-tight">
                  {{ proj.title }}
                </h2>
                <p id="reel-tagline" class="text-xs mt-1 leading-relaxed" style="color: var(--fg-muted);">
                  {{ proj.tagline }}
                </p>
              </div>
              <span
                class="w-10 h-10 rounded-full hairline-all flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform"
                style="background-color: var(--accent); color: var(--accent-fg);">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7"/><path d="M7 7h10v10"/>
                </svg>
              </span>
            </div>
          </div>
        }

        <!-- Progress Scrubbers -->
        <div class="mt-4 flex items-center gap-1.5" role="tablist" aria-label="Featured projects">
          @for (item of projects; track item.id; let i = $index) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="i === index()"
              [attr.aria-label]="'Show ' + item.title"
              (click)="selectIndex(i)"
              class="h-1 flex-1 rounded-full overflow-hidden transition-opacity hover:opacity-100"
              style="background-color: var(--line-strong);">
              @if (i < index()) {
                <span class="block h-full w-full" style="background-color: var(--accent);"></span>
              } @else if (i === index()) {
                <span class="block reel-bar-fill"></span>
              }
            </button>
          }
        </div>
      </div>

      <!-- Bottom Reel Controls -->
      <div
        class="relative z-10 px-6 py-4 hairline-t flex items-center justify-between gap-3 backdrop-blur-sm"
        style="background-color: var(--glass);">
        <button
          id="reel-open-btn"
          type="button"
          (click)="openActive()"
          class="text-[11px] font-mono-tech uppercase tracking-widest hover:opacity-75 transition-opacity"
          style="color: var(--accent);">
          Open Case Study →
        </button>
        <div class="flex items-center gap-1.5">
          <button
            id="reel-prev-btn"
            type="button"
            (click)="step(-1)"
            class="w-8 h-8 rounded-full hairline-all flex items-center justify-center hover:opacity-75 transition-opacity"
            aria-label="Previous featured project">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
            </svg>
          </button>
          <button
            id="reel-next-btn"
            type="button"
            (click)="step(1)"
            class="w-8 h-8 rounded-full hairline-all flex items-center justify-center hover:opacity-75 transition-opacity"
            aria-label="Next featured project">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `
})
export class WorkReelComponent implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  public readonly ui = inject(StudioUiService);
  public readonly projects = REEL_PROJECTS;

  public readonly index = signal(0);
  public readonly paused = signal(false);
  public readonly active = computed(() => this.projects[this.index()]);
  public readonly formattedCounter = computed(
    () => `${String(this.index() + 1).padStart(2, '0')} / ${String(this.projects.length).padStart(2, '0')}`
  );

  private autoTimer: ReturnType<typeof setInterval> | null = null;
  private swipeStartX: number | null = null;

  public ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.resetAuto();
    }
  }

  public ngOnDestroy(): void {
    if (this.autoTimer) clearInterval(this.autoTimer);
  }

  public setPaused(val: boolean): void {
    this.paused.set(val);
  }

  public step(delta: number): void {
    this.ui.playTick(delta > 0 ? 580 : 480, 0.03);
    this.index.update(i => wrapIndex(i, delta, this.projects.length));
    this.resetAuto();
  }

  public selectIndex(i: number): void {
    this.ui.playTick(540, 0.03);
    this.index.set(i);
    this.resetAuto();
  }

  public openActive(): void {
    const p = this.active();
    if (p) this.ui.openCaseDrawer(p.id);
  }

  public onPointerDown(e: PointerEvent): void {
    this.swipeStartX = e.clientX;
  }

  public onPointerUp(e: PointerEvent): void {
    if (this.swipeStartX === null) return;
    const dx = e.clientX - this.swipeStartX;
    this.swipeStartX = null;
    if (Math.abs(dx) > 45) {
      this.step(dx < 0 ? 1 : -1);
    } else {
      this.openActive();
    }
  }

  private resetAuto(): void {
    if (this.autoTimer) clearInterval(this.autoTimer);
    if (!isPlatformBrowser(this.platformId)) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    this.autoTimer = setInterval(() => {
      if (!this.paused() && !this.ui.drawerOpen() && !this.ui.cmdOpen() && !this.ui.cliOpen() && !this.ui.resumeOpen()) {
        this.index.update(i => wrapIndex(i, 1, this.projects.length));
      }
    }, 5200);
  }
}
