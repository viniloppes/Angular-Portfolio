import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { caseSlug, hasCasePage } from '../../core/case-catalog';
import { CaseProgressService } from '../../core/case-progress.service';
import { CaseTransitionService } from '../../core/case-transition.service';
import { isPlayableCase } from '../../core/playable-case';
import { PortfolioCase } from '../../core/portfolio-case';
import { PortfolioDataService } from '../../core/portfolio-data.service';

/** tile: bloco de destaque do bento; card: item do índice. */
export type CaseCardVariant = 'tile' | 'card';

@Component({
  selector: 'app-case-card',
  imports: [RouterLink, NgTemplateOutlet],
  templateUrl: './case-card.html',
  styleUrl: './case-card.css',
  host: { '[class.is-tile]': "variant() === 'tile'" },
})
export class CaseCard {
  readonly item = input.required<PortfolioCase>();
  readonly variant = input<CaseCardVariant>('card');
  /** Desligue onde todos os itens são jogos e o selo só repetiria o título da página. */
  readonly showPlayable = input(true);

  private readonly portfolio = inject(PortfolioDataService);
  private readonly progress = inject(CaseProgressService);
  private readonly transition = inject(CaseTransitionService);
  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('preview');

  readonly playing = signal(false);

  readonly internalLink = computed(() => {
    const item = this.item();
    if (item.routeUrl) return item.routeUrl;
    return hasCasePage(item) ? '/projects/' + caseSlug(item) : null;
  });
  readonly cover = computed(() => this.portfolio.imageUrl(this.item().thumbnailUrl));
  readonly previewSrc = computed(() => {
    const path = this.item().previewUrl;
    return path ? this.portfolio.imageUrl(path) : null;
  });
  private readonly originKey = computed(() => `${this.variant()}:${this.item().id}`);
  readonly transitionName = computed(() => (this.transition.origin() === this.originKey() ? 'case-media' : null));

  readonly chips = computed(() => {
    const item = this.item();
    const chips = [...(item.tags ?? [])];
    if (this.showPlayable() && !item.routeUrl && isPlayableCase(item)) chips.push('Jogável');
    return chips;
  });

  get collected(): boolean {
    return this.progress.has(this.item().id);
  }

  markOrigin(anchor: HTMLElement): void {
    const media = anchor.querySelector<HTMLElement>('[data-case-media]');
    if (!media || this.item().routeUrl) return;
    // Aplicado direto no DOM: a captura da transição pode acontecer antes da próxima detecção de mudanças.
    media.ownerDocument.querySelectorAll<HTMLElement>('[data-case-media]').forEach((node) => (node.style.viewTransitionName = ''));
    media.style.viewTransitionName = 'case-media';
    this.transition.origin.set(this.originKey());
  }

  hover(event: PointerEvent): void {
    if (event.pointerType === 'mouse') this.play();
  }

  focus(target: EventTarget | null): void {
    if (target instanceof Element && target.matches(':focus-visible')) this.play();
  }

  stop(): void {
    const video = this.video()?.nativeElement;
    if (!video || !this.playing()) return;
    this.playing.set(false);
    video.pause();
    video.currentTime = 0;
  }

  /** Toca também com movimento reduzido: a prévia é curta e só começa por um gesto do próprio visitante. */
  private play(): void {
    const video = this.video()?.nativeElement;
    if (!video) return;
    this.playing.set(true);
    video.play()?.catch(() => this.playing.set(false));
  }
}
