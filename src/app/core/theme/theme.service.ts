import { Injectable, signal, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { StudioTheme } from '../../data/studio.data';

export type ThemeMode = StudioTheme;

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'scb_studio_theme';

  public currentTheme = signal<StudioTheme>('noir');

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const savedTheme = localStorage.getItem(this.STORAGE_KEY) as StudioTheme | null;
      if (savedTheme === 'noir' || savedTheme === 'alabaster' || savedTheme === 'volt') {
        this.currentTheme.set(savedTheme);
      }

      this.applyTheme(this.currentTheme());

      effect(() => {
        const theme = this.currentTheme();
        this.applyTheme(theme);
        try {
          localStorage.setItem(this.STORAGE_KEY, theme);
        } catch {
          // ignore storage errors in private contexts
        }
      });
    }
  }

  public toggleTheme(): void {
    const order: StudioTheme[] = ['noir', 'alabaster', 'volt'];
    this.currentTheme.update(curr => order[(order.indexOf(curr) + 1) % order.length]);
  }

  public setTheme(theme: StudioTheme): void {
    this.currentTheme.set(theme);
  }

  private applyTheme(theme: StudioTheme): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'alabaster') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme === 'alabaster' ? '#F4F3EE' : theme === 'volt' ? '#050607' : '#08080A'
      );
    }
  }
}
