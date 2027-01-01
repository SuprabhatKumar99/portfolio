import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { STUDIO_PROFILE } from '../../../data/studio.data';
import { StudioUiService } from '../../studio/studio-ui.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="w-full hairline-t" style="background-color: var(--bg);">
      <div
        class="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono-tech uppercase tracking-widest"
        style="color: var(--fg-muted);">
        <span>© 2026 {{ profile.name }}</span>
        <div class="flex flex-wrap items-center justify-center gap-6">
          <a routerLink="/projects" class="hover:opacity-100 opacity-80 transition-opacity">Archive</a>
          <button
            id="footer-cmd-trigger"
            type="button"
            (click)="ui.openCmd()"
            class="hover:opacity-100 opacity-80 transition-opacity uppercase">
            Command ⌘K
          </button>
          <a
            href="#top"
            (click)="backToTop($event)"
            class="hover:opacity-100 opacity-80 transition-opacity">
            Back to Top ↑
          </a>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {
  public readonly ui = inject(StudioUiService);
  public readonly profile = STUDIO_PROFILE;

  public backToTop(e: Event): void {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
