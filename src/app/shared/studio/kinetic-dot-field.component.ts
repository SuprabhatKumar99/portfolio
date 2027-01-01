import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface DotNode {
  ox: number;
  oy: number;
  x: number;
  y: number;
}

@Component({
  selector: 'app-kinetic-dot-field',
  standalone: true,
  template: `
    <canvas
      #canvas
      class="absolute inset-0 w-full h-full pointer-events-none opacity-65 block"
      aria-hidden="true">
    </canvas>
  `
})
export class KineticDotFieldComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private readonly platformId = inject(PLATFORM_ID);

  private rafId: number | null = null;
  private dots: DotNode[] = [];
  private width = 0;
  private height = 0;
  private pointer = { x: -999, y: -999 };
  private resizeObserver: ResizeObserver | null = null;

  private readonly onPointerMove = (e: PointerEvent) => {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    this.pointer.x = e.clientX - rect.left;
    this.pointer.y = e.clientY - rect.top;
  };

  private readonly onPointerLeave = () => {
    this.pointer.x = -999;
    this.pointer.y = -999;
  };

  public ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement;

    this.resize();
    if (parent && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(parent);
    }

    if (parent) {
      parent.addEventListener('pointermove', this.onPointerMove);
      parent.addEventListener('pointerleave', this.onPointerLeave);
    }

    if (prefersReduced) {
      this.drawFrame(0);
    } else {
      const tick = (t: number) => {
        this.drawFrame(t);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
  }

  public ngOnDestroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver?.disconnect();
    const parent = this.canvasRef?.nativeElement?.parentElement;
    if (parent) {
      parent.removeEventListener('pointermove', this.onPointerMove);
      parent.removeEventListener('pointerleave', this.onPointerLeave);
    }
  }

  private resize(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || canvas.parentElement?.clientWidth || 320));
    const h = Math.max(1, Math.round(rect.height || canvas.parentElement?.clientHeight || 320));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = w;
    this.height = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const gap = 32;
    this.dots = [];
    for (let y = gap / 2; y < h; y += gap) {
      for (let x = gap / 2; x < w; x += gap) {
        this.dots.push({ ox: x, oy: y, x, y });
      }
    }
  }

  private drawFrame(time: number): void {
    const canvas = this.canvasRef?.nativeElement;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && (Math.abs(rect.width - this.width) > 4 || Math.abs(rect.height - this.height) > 4)) {
      this.resize();
    }

    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim() || '#FF4D00';
    const isLight = document.documentElement.getAttribute('data-theme') === 'alabaster';
    const baseColor = isLight ? 'rgba(12,12,14,0.22)' : 'rgba(244,244,240,0.2)';

    ctx.clearRect(0, 0, this.width, this.height);

    for (const d of this.dots) {
      const wave = Math.sin(time * 0.0014 + d.ox * 0.02 + d.oy * 0.016) * 2.2;
      let tx = d.ox;
      let ty = d.oy + wave;

      const dx = tx - this.pointer.x;
      const dy = ty - this.pointer.y;
      const dist = Math.hypot(dx, dy);
      const radius = 110;

      if (dist < radius && dist > 0.1) {
        const force = (1 - dist / radius) * 20;
        tx += (dx / dist) * force;
        ty += (dy / dist) * force;
        ctx.fillStyle = accent;
        ctx.globalAlpha = Math.max(0.28, 1 - dist / radius);
      } else {
        ctx.fillStyle = baseColor;
        ctx.globalAlpha = 1;
      }

      d.x += (tx - d.x) * 0.14;
      d.y += (ty - d.y) * 0.14;

      ctx.beginPath();
      ctx.arc(d.x, d.y, dist < radius ? 2.2 : 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
