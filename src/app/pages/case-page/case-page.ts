import { isPlatformBrowser } from '@angular/common';
import { Component, computed, effect, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { caseSlug, hasCasePage } from '../../core/case-catalog';
import { playableGameUrl } from '../../core/playable-case';
import { PortfolioCase } from '../../core/portfolio-case';
import { PortfolioDataService } from '../../core/portfolio-data.service';
import { youTubeEmbedUrl } from '../../core/youtube';
import { prefersReducedMotion } from '../../shared/reduced-motion';

@Component({
  selector: 'app-case-page',
  imports: [RouterLink],
  host: { class: 'block' },
  templateUrl: './case-page.html',
  styleUrl: './case-page.css',
})
export class CasePage implements OnInit {
  private readonly portfolio = inject(PortfolioDataService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly title = inject(Title);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly slug = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('slug') ?? '')), {
    initialValue: '',
  });

  readonly cases = signal<PortfolioCase[]>(this.portfolio.peekPublicCases() ?? []);
  readonly loading = signal(this.portfolio.peekPublicCases() === null);
  readonly errorMessage = signal('');

  readonly item = computed(() => this.cases().find((entry) => caseSlug(entry) === this.slug() || entry.id === this.slug()) ?? null);

  readonly next = computed(() => {
    const current = this.item();
    const pages = this.cases().filter(hasCasePage);
    if (!current || pages.length === 0) return null;
    const candidate = pages[(pages.findIndex((entry) => entry.id === current.id) + 1) % pages.length];
    return candidate.id === current.id ? null : candidate;
  });

  readonly videoUrl = computed(() => {
    const url = youTubeEmbedUrl(this.item()?.youtubeUrl);
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });
  readonly gameHref = computed(() => playableGameUrl(this.item()?.gameUrl));
  readonly gameUrl = computed(() => {
    const url = this.gameHref();
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });

  readonly playing = signal(false);
  /** Id do case cujo jogo o visitante pediu para carregar; o iframe só entra depois disso. */
  readonly startedGame = signal('');
  private readonly measured = signal<{ id: string; wide: boolean } | null>(null);

  /** Mídia deitada ocupa a largura toda; em pé, a coluna da esquerda. Medida no próprio arquivo. */
  readonly wide = computed(() => {
    const current = this.item();
    const size = this.measured();
    if (current && size?.id === current.id) return size.wide;
    return !current?.previewUrl;
  });

  constructor() {
    effect(() => {
      const current = this.item();
      if (current) this.title.setTitle(`${current.name} · Vinicius Lopes`);
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) void this.loadCases();
  }

  async loadCases(): Promise<void> {
    const hasData = this.portfolio.peekPublicCases() !== null;
    this.loading.set(!hasData);
    this.errorMessage.set('');

    try {
      this.cases.set(await this.portfolio.getPublicCases());
    } catch {
      if (!hasData) this.errorMessage.set('O catálogo não respondeu. Tente novamente em alguns instantes.');
    } finally {
      this.loading.set(false);
    }
  }

  imageUrl(path: string): string {
    return this.portfolio.imageUrl(path);
  }

  slugOf(entry: PortfolioCase): string {
    return caseSlug(entry);
  }

  measure(id: string, width: number, height: number): void {
    if (width && height) this.measured.set({ id, wide: width > height });
  }

  autoplay(video: HTMLVideoElement): void {
    if (!prefersReducedMotion()) video.play()?.catch(() => this.playing.set(false));
  }

  private startedByHover = false;

  /** Com movimento reduzido não há autoplay; passar o mouse sobre a mídia inicia a prévia. */
  preview(event: PointerEvent, video: HTMLVideoElement): void {
    if (event.pointerType !== 'mouse' || !prefersReducedMotion() || !video.paused) return;
    this.startedByHover = true;
    video.play()?.catch(() => this.playing.set(false));
  }

  endHover(): void {
    this.startedByHover = false;
  }

  toggle(video: HTMLVideoElement): void {
    // O primeiro clique logo após o hover não pode pausar o que o próprio hover acabou de iniciar.
    if (this.startedByHover) {
      this.startedByHover = false;
      return;
    }
    if (video.paused) video.play()?.catch(() => this.playing.set(false));
    else video.pause();
  }
}
