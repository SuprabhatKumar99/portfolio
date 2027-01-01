import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StudioUiService } from '../../core/studio/studio-ui.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      id="toast"
      role="status"
      aria-live="polite"
      class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] px-5 py-2.5 rounded-full font-mono-tech text-xs uppercase tracking-wider shadow-2xl transition-all duration-300 pointer-events-none"
      [style.background-color]="'var(--fg)'"
      [style.color]="'var(--bg)'"
      [class.opacity-0]="!ui.toastVisible()"
      [class.translate-y-4]="!ui.toastVisible()"
      [class.opacity-100]="ui.toastVisible()"
      [class.translate-y-0]="ui.toastVisible()">
      {{ ui.toastMessage() }}
    </div>
  `
})
export class ToastComponent {
  public readonly ui = inject(StudioUiService);
}
