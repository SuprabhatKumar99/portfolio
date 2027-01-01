import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { StudioUiService } from '../../core/studio/studio-ui.service';

@Component({
  selector: 'app-case-study-drawer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    @if (ui.drawerOpen() || ui.activeProject()) {
      <div
        id="case-drawer"
        class="case-drawer fixed inset-0 z-50"
        [class.is-open]="ui.drawerOpen()"
        [class.pointer-events-none]="!ui.drawerOpen()"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title">
        <div
          class="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300"
          [class.opacity-0]="!ui.drawerOpen()"
          (click)="ui.closeCaseDrawer()">
        </div>

        <aside
          id="case-drawer-panel"
          class="case-drawer-panel absolute top-0 right-0 h-full w-full max-w-2xl overflow-y-auto hairline-l shadow-2xl flex flex-col"
          style="background-color: var(--bg);">
          @if (ui.activeProject(); as proj) {
            <!-- Sticky Drawer Header -->
            <div
              class="sticky top-0 z-10 px-6 py-4 hairline-b flex items-center justify-between gap-3 backdrop-blur-md"
              style="background-color: var(--glass);">
              <span class="font-mono-tech text-xs uppercase tracking-widest" style="color: var(--accent);">
                Project {{ proj.num }} // {{ proj.catLabel }}
              </span>
              <div class="flex items-center gap-1.5">
                <button
                  id="drawer-prev-btn"
                  type="button"
                  (click)="ui.stepDrawer(-1)"
                  class="w-8 h-8 rounded-full hairline-all flex items-center justify-center hover:opacity-75 transition-opacity"
                  aria-label="Previous project">
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
                  </svg>
                </button>
                <button
                  id="drawer-next-btn"
                  type="button"
                  (click)="ui.stepDrawer(1)"
                  class="w-8 h-8 rounded-full hairline-all flex items-center justify-center hover:opacity-75 transition-opacity"
                  aria-label="Next project">
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
                  </svg>
                </button>
                <button
                  id="close-drawer-btn"
                  type="button"
                  (click)="ui.closeCaseDrawer()"
                  class="px-3 py-1.5 rounded-full hairline-all font-mono-tech text-[11px] uppercase hover:opacity-75 transition-opacity ml-1">
                  Close ✕
                </button>
              </div>
            </div>

            <!-- Drawer Body -->
            <div class="p-6 sm:p-8 space-y-7 flex-1">
              <div class="aspect-[16/10] w-full rounded-xl overflow-hidden hairline-all bg-[#0B0F19]">
                <img [src]="proj.heroImage" [alt]="proj.title + ' preview'" class="w-full h-full object-contain" />
              </div>

              <div>
                <div class="flex items-center justify-between gap-4 mb-2">
                  <span class="font-mono-tech text-xs uppercase tracking-widest" style="color: var(--fg-muted);">{{ proj.status }}</span>
                  <span class="font-mono-tech text-xs uppercase tracking-widest" style="color: var(--accent);">{{ proj.catLabel }}</span>
                </div>
                <h2 id="drawer-title" class="font-syne font-extrabold text-2xl sm:text-4xl uppercase tracking-tight leading-tight">
                  {{ proj.title }}
                </h2>
                <p class="mt-2 text-base" style="color: var(--fg-muted);">{{ proj.tagline }}</p>
              </div>

              <p class="text-sm sm:text-base leading-relaxed" style="color: var(--fg-muted);">
                {{ proj.desc }}
              </p>

              <div class="pt-5 hairline-t grid grid-cols-1 gap-5">
                <div>
                  <h3 class="font-mono-tech text-[11px] uppercase tracking-widest mb-2" style="color: var(--accent);">Problem</h3>
                  <p class="text-sm leading-relaxed" style="color: var(--fg-muted);">{{ proj.problem }}</p>
                </div>
                <div>
                  <h3 class="font-mono-tech text-[11px] uppercase tracking-widest mb-2" style="color: var(--accent);">Solution</h3>
                  <p class="text-sm leading-relaxed" style="color: var(--fg-muted);">{{ proj.solution }}</p>
                </div>
                <div>
                  <h3 class="font-mono-tech text-[11px] uppercase tracking-widest mb-2" style="color: var(--accent);">Architecture</h3>
                  <p class="font-mono-tech text-xs leading-relaxed p-4 rounded-xl hairline-all" style="background-color: var(--bg-elevated);">{{ proj.architecture }}</p>
                </div>
              </div>

              <div class="pt-5 hairline-t">
                <h3 class="font-mono-tech text-[11px] uppercase tracking-widest mb-3" style="color: var(--fg-muted);">
                  Outcomes
                </h3>
                <ul class="space-y-2.5 text-sm">
                  @for (point of proj.outcomes; track point) {
                    <li class="flex items-start gap-2.5 leading-relaxed">
                      <span class="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style="background-color: var(--accent);"></span>
                      <span>{{ point }}</span>
                    </li>
                  }
                </ul>
              </div>

              <div class="pt-5 hairline-t">
                <h3 class="font-mono-tech text-[11px] uppercase tracking-widest mb-3" style="color: var(--fg-muted);">
                  Technologies
                </h3>
                <div class="flex flex-wrap gap-2">
                  @for (tech of proj.stack; track tech) {
                    <span class="px-3 py-1.5 rounded-full hairline-all font-mono-tech text-[11px]">
                      {{ tech }}
                    </span>
                  }
                </div>
              </div>
            </div>

            <!-- Sticky Drawer Footer -->
            <div
              class="sticky bottom-0 px-6 py-4 hairline-t flex flex-wrap items-center justify-between gap-3 backdrop-blur-md"
              style="background-color: var(--glass);">
              <div class="flex items-center gap-2">
                <button
                  id="drawer-copy-btn"
                  type="button"
                  (click)="copyBrief()"
                  class="px-4 py-2.5 rounded-full hairline-all font-mono-tech text-xs uppercase hover:opacity-75 transition-opacity">
                  Copy Brief
                </button>
                @if (proj.githubUrl) {
                  <a
                    [href]="proj.githubUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="px-4 py-2.5 rounded-full hairline-all font-mono-tech text-xs uppercase hover:opacity-75 transition-opacity">
                    GitHub ↗
                  </a>
                }
              </div>
              <a
                [routerLink]="['/projects', proj.id]"
                (click)="ui.closeCaseDrawer()"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-mono-tech text-xs uppercase font-semibold transition-transform active:scale-95"
                style="background-color: var(--accent); color: var(--accent-fg);">
                <span>Full Case Study</span>
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7"/><path d="M7 7h10v10"/>
                </svg>
              </a>
            </div>
          }
        </aside>
      </div>
    }
  `
})
export class CaseStudyDrawerComponent {
  public readonly ui = inject(StudioUiService);

  public copyBrief(): void {
    const p = this.ui.activeProject();
    if (!p) return;
    this.ui.copyText(
      `${p.title} — ${p.tagline}\n${p.desc}\nStack: ${p.stack.join(', ')}`,
      `Copied ${p.title} brief`
    );
  }
}
