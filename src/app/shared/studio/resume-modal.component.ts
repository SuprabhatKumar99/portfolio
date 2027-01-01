import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { STUDIO_PROFILE, STUDIO_PROJECTS } from '../../data/studio.data';
import { SKILLS_DATA } from '../../data/skills';
import { StudioUiService } from '../../core/studio/studio-ui.service';

@Component({
  selector: 'app-resume-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (ui.resumeOpen()) {
      <div
        id="resume-modal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-label="Resume Preview"
        (click)="onBackdropClick($event)">
        <div
          class="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl hairline-all shadow-2xl"
          style="background-color: var(--bg);">
          <div
            class="sticky top-0 px-6 py-4 hairline-b flex flex-wrap items-center justify-between gap-2 backdrop-blur-md"
            style="background-color: var(--glass);">
            <span class="font-mono-tech text-xs uppercase tracking-widest" style="color: var(--accent);">
              RESUME.PDF // {{ profile.location }}
            </span>
            <div class="flex items-center gap-2">
              <a
                [href]="profile.resumeUrl"
                download="Suprabhat_Banerjee_Resume.pdf"
                class="px-3 py-1.5 rounded-full font-mono-tech text-[11px] uppercase font-medium"
                style="background-color: var(--accent); color: var(--accent-fg);">
                Download PDF
              </a>
              <button
                id="resume-copy-btn"
                type="button"
                (click)="copySummary()"
                class="px-3 py-1.5 rounded-full hairline-all font-mono-tech text-[11px] uppercase hover:opacity-75 transition-opacity">
                Copy Summary
              </button>
              <button
                id="close-resume-btn"
                type="button"
                (click)="ui.closeResume()"
                class="px-3 py-1.5 rounded-full hairline-all font-mono-tech text-[11px] uppercase hover:opacity-75 transition-opacity">
                Close ✕
              </button>
            </div>
          </div>

          <div class="p-6 sm:p-8 space-y-6 text-sm">
            <div class="pb-5 hairline-b">
              <h3 class="font-syne font-extrabold text-2xl sm:text-3xl uppercase tracking-tight">
                {{ profile.name }}
              </h3>
              <p class="font-mono-tech text-xs mt-1" style="color: var(--accent);">
                {{ profile.title }}
              </p>
              <div class="flex flex-wrap gap-4 mt-3 font-mono-tech text-xs" style="color: var(--fg-muted);">
                <a [href]="profile.githubUrl" target="_blank" rel="noopener noreferrer" class="underline hover:opacity-80">
                  GitHub ({{ profile.githubHandle }})
                </a>
                <a [href]="profile.linkedinUrl" target="_blank" rel="noopener noreferrer" class="underline hover:opacity-80">
                  LinkedIn
                </a>
                <a [href]="'mailto:' + profile.email" class="underline hover:opacity-80">
                  {{ profile.email }}
                </a>
              </div>
            </div>

            <div>
              <h4 class="font-mono-tech text-[11px] uppercase tracking-widest mb-2.5" style="color: var(--fg-muted);">
                Core Skills
              </h4>
              <div class="space-y-2 leading-relaxed" style="color: var(--fg-muted);">
                @for (group of skills.slice(0, 4); track group.id) {
                  <p>
                    <strong style="color: var(--fg);">{{ group.title }}:</strong>
                    {{ getSkillNames(group.skills) }}
                  </p>
                }
              </div>
            </div>

            <div>
              <h4 class="font-mono-tech text-[11px] uppercase tracking-widest mb-3" style="color: var(--fg-muted);">
                Experience
              </h4>
              <div class="space-y-3">
                @for (exp of profile.experience; track exp.id) {
                  <div class="pb-3 hairline-b last:border-b-0">
                    <div class="flex justify-between gap-4 font-semibold">
                      <span>{{ exp.role }} — {{ exp.company }}</span>
                      <span class="font-mono-tech text-xs shrink-0" style="color: var(--fg-muted);">{{ exp.period }}</span>
                    </div>
                    <p class="text-xs mt-1 leading-relaxed" style="color: var(--fg-muted);">{{ exp.description }}</p>
                  </div>
                }
              </div>
            </div>

            <div>
              <h4 class="font-mono-tech text-[11px] uppercase tracking-widest mb-3" style="color: var(--fg-muted);">
                Projects
              </h4>
              <div class="space-y-3">
                @for (proj of projects; track proj.id) {
                  <div class="pb-3 hairline-b last:border-b-0">
                    <div class="flex justify-between gap-4 font-semibold">
                      <span>{{ proj.title }}</span>
                      <span class="font-mono-tech text-xs uppercase shrink-0" style="color: var(--fg-muted);">{{ proj.status }}</span>
                    </div>
                    <p class="text-xs mt-1 leading-relaxed" style="color: var(--fg-muted);">{{ proj.tagline }}</p>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ResumeModalComponent {
  public readonly ui = inject(StudioUiService);
  public readonly profile = STUDIO_PROFILE;
  public readonly projects = STUDIO_PROJECTS;
  public readonly skills = SKILLS_DATA;

  public getSkillNames(list: { name: string }[]): string {
    return list.map(s => s.name).join(', ');
  }

  public onBackdropClick(e: MouseEvent): void {
    if ((e.target as HTMLElement).id === 'resume-modal') {
      this.ui.closeResume();
    }
  }

  public copySummary(): void {
    const summary = `${this.profile.name} — ${this.profile.title} | ${this.profile.email} | ${this.profile.githubUrl}`;
    this.ui.copyText(summary, 'Resume summary copied');
  }
}
