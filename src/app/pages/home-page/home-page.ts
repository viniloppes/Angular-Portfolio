import { isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { CaseCard } from '../../components/case-card/case-card';
import { CaseIndex } from '../../components/case-index/case-index';
import { featuredCases } from '../../core/case-catalog';
import { localGameCases } from '../../core/local-games';
import { PortfolioCase } from '../../core/portfolio-case';
import { PortfolioDataService } from '../../core/portfolio-data.service';
import { ScrollRevealDirective } from '../../shared/scroll-reveal.directive';
import { HomeStory } from './home-story';

@Component({
  selector: 'app-home-page',
  imports: [CaseCard, CaseIndex, HomeStory, ScrollRevealDirective],
  host: { class: 'block' },
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage implements OnInit {
  private readonly portfolio = inject(PortfolioDataService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly cases = signal<PortfolioCase[]>(this.portfolio.peekPublicCases() ?? []);
  readonly loading = signal(this.portfolio.peekPublicCases() === null);
  readonly errorMessage = signal('');

  readonly featured = computed(() => featuredCases(this.cases()));
  /** Jogos próprios entram no fim do índice, depois dos cases do catálogo. */
  readonly allCases = computed(() => [...this.cases(), ...localGameCases()]);
  protected readonly featuredSlots = [0, 1, 2];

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
}
