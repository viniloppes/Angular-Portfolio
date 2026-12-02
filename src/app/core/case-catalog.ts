import { isPlayableCase } from './playable-case';
import { CaseHighlight, PortfolioCase } from './portfolio-case';

export interface FilterOption {
  label: string;
  /** null = sem filtro (Todos). */
  tag: string | null;
  count: number;
}

/** Filtros por área. Um case entra em todos os filtros cujas tags ele tiver. */
const AREAS: readonly { label: string; tag: string }[] = [
  { label: 'Jogos', tag: 'Jogo' },
  { label: '3D', tag: '3D' },
  { label: 'VR', tag: 'VR' },
  { label: 'Sites', tag: 'Site' },
  { label: 'Apps', tag: 'App' },
];

const sameTag = (left: string, right: string) => left.toLowerCase() === right.toLowerCase();

export function filterByTag(cases: readonly PortfolioCase[], tag: string | null): PortfolioCase[] {
  if (tag === null) return [...cases];
  return cases.filter((item) => item.tags?.some((entry) => sameTag(entry, tag)));
}

export function filterOptions(cases: readonly PortfolioCase[]): FilterOption[] {
  const areas = AREAS.map((area) => ({ ...area, count: filterByTag(cases, area.tag).length }));
  return [{ label: 'Todos', tag: null, count: cases.length }, ...areas.filter((area) => area.count > 0)];
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '');
}

export function caseSlug(item: Pick<PortfolioCase, 'id' | 'slug'>): string {
  return item.slug || item.id;
}

/** Cases que só têm um link externo abrem o link direto; os demais têm página própria. */
export function hasCasePage(item: PortfolioCase): boolean {
  if (item.routeUrl) return false;
  return Boolean(item.highlights?.length || item.previewUrl || item.youtubeUrl || isPlayableCase(item) || !item.projectUrl);
}

/** Os destaques marcados no admin vêm primeiro; sem marcação suficiente, a ordem do catálogo completa. */
export function featuredCases(cases: readonly PortfolioCase[], size = 3): PortfolioCase[] {
  return [...cases.filter((item) => item.featured), ...cases.filter((item) => !item.featured)].slice(0, size);
}

export function parseTags(value: string): string[] {
  const tags: string[] = [];
  for (const raw of value.split(',')) {
    const tag = raw.trim().slice(0, 30);
    if (tag && !tags.some((entry) => sameTag(entry, tag))) tags.push(tag);
  }
  return tags.slice(0, 8);
}

export function parseHighlights(value: unknown): CaseHighlight[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const title = typeof entry?.title === 'string' ? entry.title.trim() : '';
    const text = typeof entry?.text === 'string' ? entry.text.trim() : '';
    return title && text ? [{ title, text }] : [];
  });
}
