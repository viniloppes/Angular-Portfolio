import { isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { CaseIndex } from '../../components/case-index/case-index';
import { CaseProgressService } from '../../core/case-progress.service';
import { localGameCases } from '../../core/local-games';
import { PortfolioCase } from '../../core/portfolio-case';
import { PortfolioDataService } from '../../core/portfolio-data.service';

@Component({
  selector: 'app-projects-page',
  imports: [CaseIndex],
  host: { class: 'block' },
  templateUrl: './projects-page.html',
})
export class ProjectsPage implements OnInit {
  private readonly portfolio = inject(PortfolioDataService);
  private readonly progress = inject(CaseProgressService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly cases = signal<PortfolioCase[]>(this.portfolio.peekPublicCases() ?? []);
  readonly loading = signal(this.portfolio.peekPublicCases() === null);
  readonly errorMessage = signal('');

  readonly allCases = computed(() => [...this.cases(), ...localGameCases()]);
  readonly collectedCount = computed(() => this.progress.countIn(this.cases().map((item) => item.id)));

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
