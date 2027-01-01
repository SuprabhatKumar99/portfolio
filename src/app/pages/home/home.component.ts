import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SeoService } from '../../core/seo/seo.service';
import { StudioUiService } from '../../core/studio/studio-ui.service';
import { filterProjects, validateContactForm } from '../../core/studio/studio.logic';
import {
  ArchiveView,
  BLUEPRINTS,
  BlueprintKey,
  ProjectFilter,
  STACK_COLUMNS,
  STUDIO_PROFILE,
  STUDIO_PROJECTS,
  StackItem,
  StudioProject
} from '../../data/studio.data';
import { WorkReelComponent } from '../../shared/studio/work-reel.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, WorkReelComponent],
  template: `
    <!-- ================================================================
         HERO: SWISS EDITORIAL + INTERACTIVE 2D MAGNETIC REEL STAGE
    ================================================================ -->
    <section class="relative hairline-b overflow-x-clip">
      <div class="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-4rem)] lg:max-h-[800px]">
        <!-- Left 7 Cols -->
        <div class="lg:col-span-7 min-w-0 px-4 sm:px-8 lg:px-12 py-9 lg:py-11 flex flex-col justify-between lg:hairline-r">
          <div class="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tech uppercase tracking-[0.14em]" style="color: var(--fg-muted);">
            <span class="inline-flex items-center gap-2 min-w-0">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
              <span class="truncate">{{ profile.availability }}</span>
            </span>
            <span class="shrink-0">{{ profile.location }}</span>
          </div>

          <div class="my-7 lg:my-8 min-w-0">
            <h1 class="font-syne font-extrabold tracking-[-0.03em] leading-[1.02] text-[clamp(2.2rem,4.6vw,4.35rem)] uppercase break-words">
              <span class="hero-line-mask"><span class="hero-line-inner" style="transition-delay: 0.05s;">Full-Stack</span></span>
              <span class="hero-line-mask">
                <span class="hero-line-inner" style="transition-delay: 0.14s;">
                  <span class="font-serif-italic font-normal lowercase tracking-normal text-[1.15em]" style="color: var(--accent);">systems</span> &amp; AI
                </span>
              </span>
              <span class="hero-line-mask"><span class="hero-line-inner" style="transition-delay: 0.23s;">Architect</span></span>
            </h1>
            <p class="mt-6 max-w-xl text-base sm:text-lg leading-relaxed" style="color: var(--fg-muted);">
              {{ profile.tagline }}
            </p>
            <div class="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                (click)="scrollTo($event, 'work')"
                class="magnetic-btn inline-flex items-center gap-2.5 px-6 sm:px-7 py-3.5 sm:py-4 rounded-full font-mono-tech text-xs uppercase tracking-[0.14em] font-semibold"
                style="background-color: var(--accent); color: var(--accent-fg);"
                data-cursor="EXPLORE">
                <span>Projects (0{{ totalProjects }})</span>
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m7 7 10 10"/><path d="M17 7v10H7"/>
                </svg>
              </a>
              <button
                id="hero-cli-btn"
                type="button"
                (click)="ui.openCli()"
                class="magnetic-btn inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 sm:py-4 rounded-full hairline-all font-mono-tech text-xs uppercase tracking-[0.14em]"
                data-cursor="CLI">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>
                </svg>
                <span>CLI</span>
              </button>
              <button
                id="hero-cv-btn"
                type="button"
                (click)="ui.openResume()"
                class="magnetic-btn inline-flex items-center gap-2 px-5 py-3.5 sm:py-4 rounded-full hairline-all font-mono-tech text-xs uppercase tracking-[0.14em]"
                data-cursor="RESUME">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
                </svg>
                <span>Resume</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 hairline-t text-xs font-mono-tech">
            @for (stat of profile.stats; track stat.label) {
              <div class="min-w-0">
                <div style="color: var(--fg-muted);" class="uppercase text-[10px] tracking-widest mb-1 truncate">{{ stat.label }}</div>
                <div class="font-semibold text-sm">{{ stat.value }}</div>
              </div>
            }
          </div>
        </div>

        <!-- Right 5 Cols: Interactive Swipeable Live Work Reel + Dot Matrix -->
        <div class="lg:col-span-5 min-w-0 relative min-h-[440px] lg:min-h-0">
          <app-work-reel class="block h-full"></app-work-reel>
        </div>
      </div>
    </section>

    <!-- KINETIC MARQUEE -->
    <div class="py-5 hairline-b overflow-hidden select-none" style="background-color: var(--bg-elevated);" aria-hidden="true">
      <div class="marquee-track flex items-center gap-10 font-syne font-bold text-xl sm:text-3xl uppercase tracking-tight opacity-85">
        <span>Distributed Systems</span><span style="color: var(--accent);">✦</span>
        <span class="font-serif-italic font-normal lowercase text-2xl sm:text-4xl">agentic ai &amp; rag</span><span style="color: var(--accent);">✦</span>
        <span>Spring Boot &amp; Kafka</span><span style="color: var(--accent);">✦</span>
        <span>Angular &amp; Signals</span><span style="color: var(--accent);">✦</span>
        <span class="font-serif-italic font-normal lowercase text-2xl sm:text-4xl">event streaming</span><span style="color: var(--accent);">✦</span>
        <span>PostgreSQL &amp; Redis</span><span style="color: var(--accent);">✦</span>
        <span>Distributed Systems</span><span style="color: var(--accent);">✦</span>
        <span class="font-serif-italic font-normal lowercase text-2xl sm:text-4xl">agentic ai &amp; rag</span><span style="color: var(--accent);">✦</span>
        <span>Spring Boot &amp; Kafka</span><span style="color: var(--accent);">✦</span>
        <span>Angular &amp; Signals</span><span style="color: var(--accent);">✦</span>
        <span class="font-serif-italic font-normal lowercase text-2xl sm:text-4xl">event streaming</span><span style="color: var(--accent);">✦</span>
        <span>PostgreSQL &amp; Redis</span><span style="color: var(--accent);">✦</span>
      </div>
    </div>

    <!-- ================================================================
         01 // SELECTED WORK — EDITORIAL INDEX + GALLERY TOGGLE
    ================================================================ -->
    <section id="work" class="py-20 sm:py-28 hairline-b">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 reveal">
          <div>
            <p class="font-mono-tech text-xs uppercase tracking-[0.2em] mb-3" style="color: var(--accent);">01 // Featured Projects</p>
            <h2 class="font-syne font-extrabold text-3xl sm:text-6xl tracking-tight uppercase leading-none">
              Selected <span class="font-serif-italic font-normal lowercase">work</span>
            </h2>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <div id="work-filters" class="inline-flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter projects">
              @for (f of filters; track f.value) {
                <button
                  type="button"
                  (click)="setFilter(f.value)"
                  class="work-filter-btn px-3.5 py-2 rounded-full text-xs font-mono-tech uppercase transition-colors"
                  [class.hairline-all]="filter() !== f.value"
                  [style.background-color]="filter() === f.value ? 'var(--accent)' : 'transparent'"
                  [style.color]="filter() === f.value ? 'var(--accent-fg)' : 'var(--fg)'">
                  {{ f.label }}
                </button>
              }
            </div>
            <div class="inline-flex items-center p-1 rounded-full hairline-all" role="group" aria-label="Archive layout">
              <button
                id="view-index-btn"
                type="button"
                (click)="setView('index')"
                class="px-3.5 py-1.5 rounded-full text-xs font-mono-tech uppercase transition-colors"
                [style.background-color]="view() === 'index' ? 'var(--fg)' : 'transparent'"
                [style.color]="view() === 'index' ? 'var(--bg)' : 'var(--fg)'">
                Index
              </button>
              <button
                id="view-gallery-btn"
                type="button"
                (click)="setView('gallery')"
                class="px-3.5 py-1.5 rounded-full text-xs font-mono-tech uppercase transition-colors"
                [style.background-color]="view() === 'gallery' ? 'var(--fg)' : 'transparent'"
                [style.color]="view() === 'gallery' ? 'var(--bg)' : 'var(--fg)'">
                Gallery
              </button>
            </div>
          </div>
        </div>

        <!-- Index List View -->
        @if (view() === 'index') {
          <div id="work-index-container" class="hairline-t">
            @for (proj of filteredProjects(); track proj.id) {
              <button
                type="button"
                (click)="openCase(proj)"
                (mouseenter)="onRowEnter($event, proj)"
                (mousemove)="onRowMove($event)"
                (mouseleave)="ui.hideFloatingPreview()"
                class="project-row w-full text-left py-7 sm:py-9 px-2 sm:px-4 hairline-b grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                data-cursor="OPEN">
                <div class="md:col-span-1 font-mono-tech text-xs" style="color: var(--accent);">
                  {{ proj.num }}
                </div>
                <div class="md:col-span-5 min-w-0">
                  <h3 class="project-row-title font-syne font-extrabold text-xl sm:text-3xl uppercase tracking-tight">
                    {{ proj.title }}
                  </h3>
                </div>
                <div class="md:col-span-4 text-sm leading-relaxed" style="color: var(--fg-muted);">
                  {{ proj.tagline }}
                </div>
                <div class="md:col-span-2 flex md:justify-end items-center gap-3 font-mono-tech text-[11px] uppercase tracking-wider" style="color: var(--fg-muted);">
                  <span>{{ proj.categories[0] }}</span>
                  <svg class="w-4 h-4 shrink-0" style="color: var(--fg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M7 17 17 7"/><path d="M7 7h10v10"/>
                  </svg>
                </div>
              </button>
            }
          </div>
        } @else {
          <!-- Gallery Cards View -->
          <div id="work-gallery-container" class="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            @for (proj of filteredProjects(); track proj.id) {
              <button
                type="button"
                (click)="openCase(proj)"
                class="text-left group rounded-2xl overflow-hidden hairline-all transition-transform hover:-translate-y-1 flex flex-col"
                style="background-color: var(--bg-elevated);"
                data-cursor="INSPECT">
                <div class="aspect-[16/10] w-full overflow-hidden bg-[#0B0F19] hairline-b relative">
                  <img
                    [src]="proj.image"
                    [alt]="proj.title + ' preview'"
                    class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]" />
                  <span
                    class="absolute top-3 left-3 px-2.5 py-1 rounded-full font-mono-tech text-[10px] uppercase backdrop-blur-md"
                    style="background-color: rgba(8,8,10,0.78); color: #F4F4F0; border: 1px solid rgba(255,255,255,0.14);">
                    {{ proj.num }} // {{ proj.catLabel }}
                  </span>
                </div>
                <div class="p-6 flex-1 flex flex-col justify-between gap-4 w-full">
                  <div>
                    <h3 class="font-syne font-extrabold text-xl sm:text-2xl uppercase tracking-tight group-hover:text-[var(--accent)] transition-colors">
                      {{ proj.title }}
                    </h3>
                    <p class="mt-2 text-sm leading-relaxed" style="color: var(--fg-muted);">
                      {{ proj.tagline }}
                    </p>
                  </div>
                  <div class="pt-4 hairline-t flex items-center justify-between text-[11px] font-mono-tech uppercase" style="color: var(--fg-muted);">
                    <span>{{ proj.stackPreview.join(' • ') }}</span>
                    <span style="color: var(--accent);">Inspect →</span>
                  </div>
                </div>
              </button>
            }
          </div>
        }
      </div>
    </section>

    <!-- ================================================================
         02 // TECHNICAL MATRIX — INTERACTIVE STACK INSPECTOR
    ================================================================ -->
    <section id="capabilities" class="py-20 sm:py-28 hairline-b">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 reveal">
          <div>
            <p class="font-mono-tech text-xs uppercase tracking-[0.2em] mb-3" style="color: var(--accent);">02 // Technical Skills</p>
            <h2 class="font-syne font-extrabold text-3xl sm:text-6xl tracking-tight uppercase leading-none">
              Core <span class="font-serif-italic font-normal lowercase">stack</span>
            </h2>
          </div>
          <p class="max-w-md text-sm" style="color: var(--fg-muted);">
            Select any skill below to inspect domain context and open the matching project case study.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 hairline-t hairline-l reveal">
          @for (col of stackColumns; track col.heading) {
            <div class="hairline-r hairline-b flex flex-col min-w-0">
              <div
                class="px-5 py-4 hairline-b font-mono-tech text-[11px] uppercase tracking-[0.14em] truncate"
                style="color: var(--fg-muted); background-color: var(--bg-elevated);">
                {{ col.heading }}
              </div>
              <div class="flex-1 flex flex-col">
                @for (item of col.items; track item.name) {
                  <button
                    type="button"
                    (click)="selectTech(item)"
                    [class.is-selected]="selectedTech().name === item.name"
                    class="stack-row w-full text-left px-5 py-4 hairline-b last:border-b-0 flex items-center justify-between gap-3">
                    <span class="font-medium text-sm truncate">{{ item.name }}</span>
                    <span class="stack-muted font-mono-tech text-[10px] uppercase tracking-wider shrink-0" style="color: var(--fg-muted);">
                      {{ item.tag }}
                    </span>
                  </button>
                }
              </div>
            </div>
          }
        </div>

        <!-- Bottom Inspector Context Bar -->
        <div
          id="stack-inspector"
          class="mt-6 p-5 sm:p-6 rounded-2xl hairline-all flex flex-col md:flex-row md:items-center justify-between gap-4 reveal"
          style="background-color: var(--bg-elevated);">
          <div class="space-y-1">
            <div class="font-mono-tech text-[11px] uppercase tracking-widest" style="color: var(--accent);">
              Inspector // {{ selectedTech().name }} ({{ selectedTech().tag }})
            </div>
            <p class="text-sm" style="color: var(--fg-muted);">
              {{ selectedTech().desc }}
            </p>
          </div>
          <button
            id="stack-ctx-jump"
            type="button"
            (click)="ui.openCaseDrawer(selectedTech().targetProject)"
            class="px-5 py-2.5 rounded-full font-mono-tech text-xs uppercase font-semibold shrink-0 transition-transform active:scale-95"
            style="background-color: var(--accent); color: var(--accent-fg);">
            Inspect Build →
          </button>
        </div>
      </div>
    </section>

    <!-- ================================================================
         03 // SYSTEM BLUEPRINTS — ANIMATED SVG TOPOLOGIES
    ================================================================ -->
    <section id="architecture" class="py-20 sm:py-28 hairline-b">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 reveal">
          <div>
            <p class="font-mono-tech text-xs uppercase tracking-[0.2em] mb-3" style="color: var(--accent);">03 // System Architecture</p>
            <h2 class="font-syne font-extrabold text-3xl sm:text-6xl tracking-tight uppercase leading-none">
              How it <span class="font-serif-italic font-normal lowercase">runs</span>
            </h2>
          </div>
          <div id="arch-tabs" class="inline-flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Architecture blueprints">
            @for (bp of blueprintList; track bp.key) {
              <button
                type="button"
                role="tab"
                [attr.aria-selected]="activeBlueprintKey() === bp.key"
                (click)="selectBlueprint(bp.key)"
                class="arch-tab-btn px-4 py-2 rounded-full text-xs font-mono-tech uppercase transition-colors"
                [class.hairline-all]="activeBlueprintKey() !== bp.key"
                [style.background-color]="activeBlueprintKey() === bp.key ? 'var(--accent)' : 'transparent'"
                [style.color]="activeBlueprintKey() === bp.key ? 'var(--accent-fg)' : 'var(--fg)'">
                {{ bp.tabLabel }}
              </button>
            }
          </div>
        </div>

        @if (activeBlueprint(); as bp) {
          <div class="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden hairline-all reveal" style="background-color: var(--bg-elevated);">
            <div class="lg:col-span-7 p-6 sm:p-12 flex items-center justify-center lg:hairline-r" style="background-color: var(--bg);">
              @switch (bp.key) {
                @case ('ecommerce-rag') {
                  <svg viewBox="0 0 520 220" class="w-full max-w-[500px]" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="E-Commerce Support Bot LangGraph RAG architecture">
                    <rect x="14" y="76" width="104" height="68" rx="10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
                    <text x="66" y="106" text-anchor="middle" fill="currentColor" font-size="10" font-family="JetBrains Mono">WEB CHAT</text>
                    <text x="66" y="122" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="8.5" font-family="JetBrains Mono">FastAPI / SSE</text>
                    <path d="M120 110 H164" stroke="var(--accent)" stroke-width="1.8" class="flow-line"/>
                    <rect x="166" y="70" width="128" height="80" rx="12" stroke="var(--accent)" stroke-width="1.8"/>
                    <text x="230" y="104" text-anchor="middle" fill="currentColor" font-size="11" font-family="JetBrains Mono" font-weight="600">LANGGRAPH</text>
                    <text x="230" y="121" text-anchor="middle" fill="var(--accent)" font-size="8.5" font-family="JetBrains Mono">INTENT + TOOLS</text>
                    <path d="M296 96 L342 54" stroke="var(--accent)" stroke-width="1.6" class="flow-line"/>
                    <path d="M296 124 L342 166" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.6" class="flow-line"/>
                    <rect x="344" y="24" width="160" height="54" rx="10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
                    <text x="424" y="48" text-anchor="middle" fill="currentColor" font-size="10" font-family="JetBrains Mono">PGVECTOR RAG</text>
                    <text x="424" y="63" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="8.5" font-family="JetBrains Mono">POLICIES &amp; FAQS</text>
                    <rect x="344" y="142" width="160" height="54" rx="10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
                    <text x="424" y="166" text-anchor="middle" fill="currentColor" font-size="10" font-family="JetBrains Mono">ESCALATION</text>
                    <text x="424" y="181" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="8.5" font-family="JetBrains Mono">TICKET + AGENT SSE</text>
                  </svg>
                }
                @case ('ricozknow') {
                  <svg viewBox="0 0 520 220" class="w-full max-w-[500px]" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="RicozKnow multi-tenant knowledge platform architecture">
                    <rect x="14" y="84" width="96" height="52" rx="10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
                    <text x="62" y="108" text-anchor="middle" fill="currentColor" font-size="10" font-family="JetBrains Mono">ANGULAR</text>
                    <text x="62" y="122" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="8.5" font-family="JetBrains Mono">JWT / RBAC</text>
                    <path d="M112 110 H158" stroke="var(--accent)" stroke-width="1.8" class="flow-line"/>
                    <rect x="160" y="72" width="128" height="76" rx="12" stroke="var(--accent)" stroke-width="1.8"/>
                    <text x="224" y="105" text-anchor="middle" fill="currentColor" font-size="11" font-family="JetBrains Mono" font-weight="600">SPRING BOOT</text>
                    <text x="224" y="122" text-anchor="middle" fill="var(--accent)" font-size="8.5" font-family="JetBrains Mono">MULTI-TENANT API</text>
                    <path d="M290 96 L338 52" stroke="var(--accent)" stroke-width="1.6" class="flow-line"/>
                    <path d="M290 124 L338 168" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.6" class="flow-line"/>
                    <rect x="340" y="24" width="164" height="54" rx="10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
                    <text x="422" y="48" text-anchor="middle" fill="currentColor" font-size="10" font-family="JetBrains Mono">POSTGRESQL</text>
                    <text x="422" y="63" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="8.5" font-family="JetBrains Mono">ISOLATED TENANTS</text>
                    <rect x="340" y="142" width="164" height="54" rx="10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
                    <text x="422" y="166" text-anchor="middle" fill="currentColor" font-size="10" font-family="JetBrains Mono">REDIS + SEARCH</text>
                    <text x="422" y="181" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="8.5" font-family="JetBrains Mono">CACHE &amp; RETRIEVAL</text>
                  </svg>
                }
                @case ('aamts-ble') {
                  <svg viewBox="0 0 520 220" class="w-full max-w-[500px]" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AAMTS BLE attendance verification architecture">
                    <rect x="14" y="76" width="104" height="68" rx="10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
                    <text x="66" y="106" text-anchor="middle" fill="currentColor" font-size="10" font-family="JetBrains Mono">BLE BEACON</text>
                    <text x="66" y="122" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="8.5" font-family="JetBrains Mono">RSSI + DEVICE</text>
                    <path d="M120 110 H164" stroke="var(--accent)" stroke-width="1.8" class="flow-line"/>
                    <rect x="166" y="72" width="128" height="76" rx="12" stroke="var(--accent)" stroke-width="1.8"/>
                    <text x="230" y="105" text-anchor="middle" fill="currentColor" font-size="10.5" font-family="JetBrains Mono" font-weight="600">VERIFICATION</text>
                    <text x="230" y="122" text-anchor="middle" fill="var(--accent)" font-size="8.5" font-family="JetBrains Mono">ANTI-REPLAY / RBAC</text>
                    <path d="M296 96 L342 52" stroke="var(--accent)" stroke-width="1.6" class="flow-line"/>
                    <path d="M296 124 L342 168" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.6" class="flow-line"/>
                    <rect x="344" y="24" width="160" height="54" rx="10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
                    <text x="424" y="48" text-anchor="middle" fill="currentColor" font-size="10" font-family="JetBrains Mono">STOMP WS</text>
                    <text x="424" y="63" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="8.5" font-family="JetBrains Mono">LIVE FACULTY UI</text>
                    <rect x="344" y="142" width="160" height="54" rx="10" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>
                    <text x="424" y="166" text-anchor="middle" fill="currentColor" font-size="10" font-family="JetBrains Mono">POSTGRESQL</text>
                    <text x="424" y="181" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="8.5" font-family="JetBrains Mono">AUDIT &amp; REPORTS</text>
                  </svg>
                }
              }
            </div>

            <div class="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between gap-6">
              <div>
                <div class="font-mono-tech text-[11px] uppercase tracking-widest mb-2" style="color: var(--accent);">
                  {{ bp.label }}
                </div>
                <h3 class="font-syne font-extrabold text-2xl sm:text-3xl tracking-tight mb-3">
                  {{ bp.title }}
                </h3>
                <p class="text-sm leading-relaxed mb-6" style="color: var(--fg-muted);">
                  {{ bp.desc }}
                </p>
                <ul class="space-y-2.5 text-sm">
                  @for (pt of bp.points; track pt) {
                    <li class="flex items-start gap-2.5">
                      <span class="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style="background-color: var(--accent);"></span>
                      <span>{{ pt }}</span>
                    </li>
                  }
                </ul>
              </div>
              <div class="flex flex-wrap gap-1.5 pt-5 hairline-t">
                @for (tag of bp.tags; track tag) {
                  <span class="px-2.5 py-1 rounded-full hairline-all font-mono-tech text-[10px] uppercase">
                    {{ tag }}
                  </span>
                }
              </div>
            </div>
          </div>
        }
      </div>
    </section>

    <!-- ================================================================
         04 // ABOUT, EXPERIENCE & EDUCATION (ORIGINAL REPO CONTENT)
    ================================================================ -->
    <section id="about" class="py-20 sm:py-28 hairline-b">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start reveal">
          <div class="lg:col-span-4 min-w-0 space-y-6">
            <div>
              <p class="font-mono-tech text-xs uppercase tracking-[0.2em] mb-3" style="color: var(--accent);">04 // About</p>
              <h2 class="font-syne font-extrabold text-2xl sm:text-3xl xl:text-4xl uppercase tracking-tight leading-[1.08] mb-5 break-words">
                {{ profile.shortName }}
              </h2>
            </div>

            <div class="w-28 h-28 rounded-2xl overflow-hidden hairline-all">
              <img [src]="profile.avatarUrl" [alt]="profile.name" class="w-full h-full object-cover" />
            </div>

            <div class="space-y-3 text-xs font-mono-tech pt-5 hairline-t">
              <div class="flex justify-between gap-4">
                <span style="color: var(--fg-muted);">LOCATION</span>
                <span>{{ profile.location }}</span>
              </div>
              <div class="flex justify-between gap-4">
                <span style="color: var(--fg-muted);">DEGREE</span>
                <span class="text-right">B.Tech IT ({{ profile.education[0].period }})</span>
              </div>
              <div class="flex justify-between gap-4">
                <span style="color: var(--fg-muted);">GITHUB</span>
                <span>{{ profile.githubHandle }}</span>
              </div>
            </div>
          </div>

          <div class="lg:col-span-8 space-y-10">
            <div class="space-y-4">
              @for (para of profile.bio; track para) {
                <p class="text-base sm:text-lg leading-relaxed" style="color: var(--fg-muted);">
                  {{ para }}
                </p>
              }
            </div>

            <!-- Engineering Philosophies -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 hairline-t">
              @for (phil of profile.philosophies; track phil.title) {
                <div>
                  <h3 class="font-syne font-bold text-base mb-1.5">{{ phil.title }}</h3>
                  <p class="text-sm leading-relaxed" style="color: var(--fg-muted);">{{ phil.description }}</p>
                </div>
              }
            </div>

            <!-- Experience -->
            <div class="pt-8 hairline-t space-y-5">
              <div class="font-mono-tech text-xs uppercase tracking-[0.2em]" style="color: var(--accent);">Experience</div>
              <div class="grid grid-cols-1 gap-5">
                @for (exp of profile.experience; track exp.id) {
                  <div class="p-5 rounded-2xl hairline-all" style="background-color: var(--bg-elevated);">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div>
                        <h3 class="font-syne font-bold text-lg">{{ exp.role }}</h3>
                        <p class="text-xs font-mono-tech" style="color: var(--accent);">{{ exp.company }} • {{ exp.location }}</p>
                      </div>
                      <span class="font-mono-tech text-xs shrink-0" style="color: var(--fg-muted);">{{ exp.period }}</span>
                    </div>
                    <p class="text-sm leading-relaxed" style="color: var(--fg-muted);">{{ exp.description }}</p>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================
         05 // INITIATE CONVERSATION (ORIGINAL CONTACT DETAILS)
    ================================================================ -->
    <section id="contact" class="py-20 sm:py-28">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 reveal">
          <div class="lg:col-span-6 min-w-0 flex flex-col justify-between gap-8">
            <div class="min-w-0">
              <p class="font-mono-tech text-xs uppercase tracking-[0.2em] mb-4" style="color: var(--accent);">05 // Contact</p>
              <h2 class="font-syne font-extrabold text-[clamp(2.1rem,3.8vw,3.75rem)] leading-[1.02] tracking-[-0.03em] uppercase break-words">
                Let’s <span class="font-serif-italic font-normal lowercase" style="color: var(--accent);">build</span><br />together.
              </h2>
              <p class="mt-4 text-sm font-mono-tech break-all" style="color: var(--fg-muted);">
                {{ profile.email }}
              </p>
            </div>
            <div class="flex flex-wrap gap-3">
              @for (link of profile.socialLinks; track link.platform) {
                <a
                  [href]="link.url"
                  [attr.target]="link.url.startsWith('http') ? '_blank' : null"
                  [attr.rel]="link.url.startsWith('http') ? 'noopener noreferrer' : null"
                  class="magnetic-btn inline-flex items-center gap-2 px-5 py-3 rounded-full hairline-all font-mono-tech text-xs uppercase"
                  [attr.data-cursor]="link.platform.toUpperCase()">
                  <span>{{ link.platform }}</span>
                </a>
              }
              <button
                id="copy-profile-btn"
                type="button"
                (click)="copyGithub()"
                class="magnetic-btn inline-flex items-center gap-2 px-5 py-3 rounded-full hairline-all font-mono-tech text-xs uppercase"
                data-cursor="COPY">
                <span>Copy GitHub URL</span>
              </button>
            </div>
          </div>

          <div class="lg:col-span-6 min-w-0">
            <form id="contact-form" (ngSubmit)="submitContact()" novalidate class="space-y-6">
              <div>
                <label for="c-name" class="block font-mono-tech text-[11px] uppercase tracking-widest mb-2" style="color: var(--fg-muted);">
                  Name
                </label>
                <input
                  id="c-name"
                  name="name"
                  type="text"
                  [(ngModel)]="contactName"
                  placeholder="Your name"
                  class="w-full bg-transparent py-3.5 hairline-b outline-none text-base placeholder:opacity-40 focus:border-[var(--accent)] transition-colors"
                  style="color: var(--fg);" />
              </div>

              <div>
                <label for="c-email" class="block font-mono-tech text-[11px] uppercase tracking-widest mb-2" style="color: var(--fg-muted);">
                  Email
                </label>
                <input
                  id="c-email"
                  name="email"
                  type="email"
                  [(ngModel)]="contactEmail"
                  placeholder="you@company.com"
                  class="w-full bg-transparent py-3.5 hairline-b outline-none text-base placeholder:opacity-40 focus:border-[var(--accent)] transition-colors"
                  style="color: var(--fg);" />
              </div>

              <div>
                <label for="c-msg" class="block font-mono-tech text-[11px] uppercase tracking-widest mb-2" style="color: var(--fg-muted);">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  name="message"
                  rows="3"
                  [(ngModel)]="contactMessage"
                  placeholder="Tell me about the role, architecture challenge, or project..."
                  class="w-full bg-transparent py-3.5 hairline-b outline-none text-base placeholder:opacity-40 focus:border-[var(--accent)] transition-colors resize-none"
                  style="color: var(--fg);"></textarea>
              </div>

              @if (contactError()) {
                <p id="c-error" class="font-mono-tech text-xs text-rose-400" role="alert">
                  {{ contactError() }}
                </p>
              }

              <div class="pt-2 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  class="magnetic-btn inline-flex items-center gap-2.5 px-7 py-4 rounded-full font-mono-tech text-xs uppercase tracking-[0.14em] font-semibold"
                  style="background-color: var(--accent); color: var(--accent-fg);"
                  data-cursor="SEND">
                  <span>Dispatch Message</span>
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
                  </svg>
                </button>
                <a [href]="'mailto:' + profile.email" class="font-mono-tech text-[11px] underline" style="color: var(--fg-muted);">
                  Or email directly
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  `
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly elRef = inject(ElementRef<HTMLElement>);
  private readonly seo = inject(SeoService);
  public readonly ui = inject(StudioUiService);

  public readonly profile = STUDIO_PROFILE;
  public readonly totalProjects = STUDIO_PROJECTS.length;
  public readonly stackColumns = STACK_COLUMNS;
  public readonly blueprintList = Object.values(BLUEPRINTS);

  public readonly filters: { label: string; value: ProjectFilter }[] = [
    { label: `All (0${STUDIO_PROJECTS.length})`, value: 'all' },
    { label: 'Agentic AI', value: 'ai' },
    { label: 'Enterprise / IoT', value: 'enterprise' },
    { label: 'Full-Stack', value: 'fullstack' }
  ];

  public readonly filter = signal<ProjectFilter>('all');
  public readonly view = signal<ArchiveView>('index');
  public readonly filteredProjects = computed(() => filterProjects(STUDIO_PROJECTS, this.filter()));

  public readonly selectedTech = signal<StackItem>(STACK_COLUMNS[0].items[0]);
  public readonly activeBlueprintKey = signal<BlueprintKey>('ecommerce-rag');
  public readonly activeBlueprint = computed(() => BLUEPRINTS[this.activeBlueprintKey()]);

  public contactName = '';
  public contactEmail = '';
  public contactMessage = '';
  public readonly contactError = signal<string | null>(null);

  private observer: IntersectionObserver | null = null;

  constructor() {
    this.seo.updateMetadata({
      title: 'Home',
      description: this.profile.tagline
    });
  }

  public ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const reveals = this.elRef.nativeElement.querySelectorAll('.reveal');
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              this.observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      reveals.forEach((el: Element) => this.observer?.observe(el));
    } else {
      reveals.forEach((el: Element) => el.classList.add('visible'));
    }
  }

  public ngOnDestroy(): void {
    this.observer?.disconnect();
    this.ui.hideFloatingPreview();
  }

  public scrollTo(e: Event, id: string): void {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  public setFilter(f: ProjectFilter): void {
    this.ui.playTick(520, 0.035);
    this.filter.set(f);
  }

  public setView(v: ArchiveView): void {
    this.ui.playTick(580, 0.035);
    this.ui.hideFloatingPreview();
    this.view.set(v);
  }

  public openCase(proj: StudioProject): void {
    this.ui.openCaseDrawer(proj.id);
  }

  public onRowEnter(e: MouseEvent, proj: StudioProject): void {
    this.ui.showFloatingPreview(proj.image, e.clientX, e.clientY);
  }

  public onRowMove(e: MouseEvent): void {
    this.ui.moveFloatingPreview(e.clientX, e.clientY);
  }

  public selectTech(item: StackItem): void {
    this.ui.playTick(540, 0.03);
    this.selectedTech.set(item);
  }

  public selectBlueprint(key: BlueprintKey): void {
    this.ui.playTick(540, 0.035);
    this.activeBlueprintKey.set(key);
  }

  public copyGithub(): void {
    this.ui.copyText(this.profile.githubUrl, 'GitHub URL copied');
  }

  public submitContact(): void {
    const check = validateContactForm(this.contactName, this.contactEmail, this.contactMessage);
    if (!check.valid) {
      this.contactError.set(check.error);
      return;
    }
    const sender = this.contactName.trim();
    this.contactError.set(null);
    this.contactName = '';
    this.contactEmail = '';
    this.contactMessage = '';
    this.ui.playTick(760, 0.06);
    this.ui.showToast(`Message dispatched — thanks, ${sender}!`);
  }
}
