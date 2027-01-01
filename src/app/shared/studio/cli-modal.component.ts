import { Component, ElementRef, ViewChild, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { STUDIO_PROJECTS } from '../../data/studio.data';
import { evaluateCliCommand } from '../../core/studio/studio.logic';
import { StudioUiService } from '../../core/studio/studio-ui.service';
import { ThemeService } from '../../core/theme/theme.service';

interface CliEntry {
  kind: 'prompt' | 'output' | 'muted' | 'error';
  text: string;
}

@Component({
  selector: 'app-cli-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (ui.cliOpen()) {
      <div
        id="cli-modal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
        role="dialog"
        aria-modal="true"
        aria-label="Interactive CLI Terminal"
        (click)="onBackdropClick($event)">
        <div
          class="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#090A0D] text-[#F4F4F0] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
          <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
            <div class="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest">
              <span class="w-2 h-2 rounded-full" style="background-color: var(--accent);"></span>
              <span>SUPRABHAT.SYS Console</span>
            </div>
            <button
              id="close-cli-btn"
              type="button"
              (click)="ui.closeCli()"
              class="px-3 py-1 rounded-full border border-white/15 font-mono-tech text-[11px] uppercase hover:bg-white/10 transition-colors">
              Close ✕
            </button>
          </div>

          <!-- Chip Shortcuts -->
          <div class="px-5 py-3 border-b border-white/10 flex flex-wrap gap-1.5">
            @for (chip of chips; track chip) {
              <button
                type="button"
                (click)="runCommand(chip)"
                class="px-2.5 py-1 rounded-full border border-white/15 font-mono-tech text-[11px] text-white/80 hover:text-white hover:border-white/40 transition-colors">
                {{ chip }}
              </button>
            }
          </div>

          <!-- Output Stream -->
          <div
            #outputPane
            id="cli-output"
            class="flex-1 overflow-y-auto p-5 font-mono-tech text-xs sm:text-sm space-y-2 min-h-[220px]">
            @for (entry of entries(); track $index) {
              @if (entry.kind === 'prompt') {
                <div><span style="color: var(--accent);">$</span> {{ entry.text }}</div>
              } @else if (entry.kind === 'error') {
                <div class="text-rose-400">{{ entry.text }}</div>
              } @else if (entry.kind === 'muted') {
                <div class="text-white/55">{{ entry.text }}</div>
              } @else {
                <div class="text-white/85 whitespace-pre-wrap">{{ entry.text }}</div>
              }
            }
          </div>

          <!-- Input Prompt -->
          <form (ngSubmit)="onSubmit()" class="px-5 py-3.5 border-t border-white/10 flex items-center gap-2.5">
            <span class="font-mono-tech text-sm" style="color: var(--accent);">$</span>
            <input
              #cliInput
              id="cli-input"
              name="cliCommand"
              type="text"
              [(ngModel)]="commandInput"
              placeholder="Type help, whoami, projects, stack, cv, theme, clear..."
              autocomplete="off"
              class="w-full bg-transparent outline-none font-mono-tech text-xs sm:text-sm text-white placeholder:text-white/35"
              aria-label="CLI command input" />
            <button
              type="submit"
              class="px-3.5 py-1.5 rounded-full font-mono-tech text-[11px] uppercase font-semibold shrink-0"
              style="background-color: var(--accent); color: var(--accent-fg);">
              Run
            </button>
          </form>
        </div>
      </div>
    }
  `
})
export class CliModalComponent {
  @ViewChild('cliInput') cliInput?: ElementRef<HTMLInputElement>;
  @ViewChild('outputPane') outputPane?: ElementRef<HTMLDivElement>;

  public readonly ui = inject(StudioUiService);
  private readonly themeService = inject(ThemeService);

  public readonly chips = ['help', 'whoami', 'projects', 'stack', 'cv', 'theme', 'clear'];
  public readonly entries = signal<CliEntry[]>([
    { kind: 'muted', text: 'SUPRABHAT.SYS Console — type "help" or click a command above.' }
  ]);
  public commandInput = '';

  constructor() {
    effect(() => {
      if (this.ui.cliOpen()) {
        setTimeout(() => this.cliInput?.nativeElement?.focus(), 30);
      }
    });
  }

  public onBackdropClick(e: MouseEvent): void {
    if ((e.target as HTMLElement).id === 'cli-modal') {
      this.ui.closeCli();
    }
  }

  public onSubmit(): void {
    const raw = this.commandInput;
    this.commandInput = '';
    this.runCommand(raw);
  }

  public runCommand(raw: string): void {
    const trimmed = raw.trim();
    if (!trimmed) return;
    this.ui.playTick(540, 0.03);

    const res = evaluateCliCommand(trimmed, STUDIO_PROJECTS, this.themeService.currentTheme());
    if (res.type === 'clear') {
      this.entries.set([]);
      return;
    }

    const nextEntries: CliEntry[] = [
      ...this.entries(),
      { kind: 'prompt', text: trimmed }
    ];

    if (res.type === 'open-resume') {
      this.entries.set(nextEntries);
      this.ui.closeCli();
      this.ui.openResume();
      return;
    }

    if (res.type === 'cycle-theme' && res.nextTheme) {
      this.themeService.setTheme(res.nextTheme);
      nextEntries.push(...res.lines.map(text => ({ kind: 'muted' as const, text })));
    } else if (res.type === 'error') {
      nextEntries.push(...res.lines.map(text => ({ kind: 'error' as const, text })));
    } else {
      nextEntries.push(...res.lines.map(text => ({ kind: 'output' as const, text })));
    }

    this.entries.set(nextEntries);
    setTimeout(() => {
      const el = this.outputPane?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    }, 10);
  }
}
