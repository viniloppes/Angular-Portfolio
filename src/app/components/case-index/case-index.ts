import { Component, computed, input, output, signal } from '@angular/core';
import { filterByTag, filterOptions } from '../../core/case-catalog';
import { pluralize } from '../../core/catalog-summary';
import { PortfolioCase } from '../../core/portfolio-case';
import { CaseCard } from '../case-card/case-card';

@Component({
  selector: 'app-case-index',
  imports: [CaseCard],
  templateUrl: './case-index.html',
  styleUrl: './case-index.css',
})
export class CaseIndex {
  readonly cases = input<PortfolioCase[]>([]);
  readonly loading = input(false);
  readonly errorMessage = input('');
  readonly filters = input(true);
  readonly showPlayable = input(true);
  readonly collectionLabel = input('projetos');
  readonly itemLabel = input('projeto');
  readonly retry = output<void>();

  protected readonly pluralize = pluralize;
  protected readonly loadingSlots = [0, 1, 2, 3];

  readonly activeTag = signal<string | null>(null);
  readonly options = computed(() => filterOptions(this.cases()));
  /** Se o filtro ativo sumir após recarregar, volta a mostrar tudo. */
  readonly selectedTag = computed(() => (this.options().some((option) => option.tag === this.activeTag()) ? this.activeTag() : null));
  readonly visibleCases = computed(() => filterByTag(this.cases(), this.selectedTag()));
}
