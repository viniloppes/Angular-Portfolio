import { isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { CaseIndex } from '../../components/case-index/case-index';
import { localGameCases } from '../../core/local-games';
import { isPlayableCase } from '../../core/playable-case';
import { PortfolioCase } from '../../core/portfolio-case';
import { PortfolioDataService } from '../../core/portfolio-data.service';

@Component({
  selector: 'app-games-page',
  imports: [CaseIndex],
  host: { class: 'block' },
  templateUrl: './games-page.html',
})
export class GamesPage implements OnInit {
  private readonly portfolio = inject(PortfolioDataService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly cases = signal<PortfolioCase[]>(this.portfolio.peekPublicCases() ?? []);
  readonly loading = signal(this.portfolio.peekPublicCases() === null);
  readonly errorMessage = signal('');
  /** Jogos locais primeiro; os cases jogáveis do catálogo vêm em seguida, nos mesmos cards. */
  readonly playableCases = computed(() => [...localGameCases(), ...this.cases().filter(isPlayableCase)]);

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
