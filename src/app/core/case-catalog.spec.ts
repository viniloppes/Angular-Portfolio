import { caseSlug, filterByTag, filterOptions, hasCasePage, parseHighlights, parseTags, slugify } from './case-catalog';
import { PortfolioCase } from './portfolio-case';

function item(overrides: Partial<PortfolioCase>): PortfolioCase {
  return {
    id: 'id-1',
    name: 'Projeto',
    description: 'Descrição',
    category: 'Game',
    categoryId: 'c',
    thumbnailUrl: '/assets/x.webp',
    sortOrder: 1,
    isActive: true,
    ...overrides,
  };
}

describe('case catalog', () => {
  const cases = [
    item({ id: 'a', tags: ['Jogo', '3D'] }),
    item({ id: 'b', tags: ['VR', '3D'] }),
    item({ id: 'c', tags: ['Site'] }),
    item({ id: 'd' }),
  ];

  it('offers only filters that have cases, with counts, keeping Todos first', () => {
    expect(filterOptions(cases).map((option) => [option.label, option.count])).toEqual([
      ['Todos', 4],
      ['Jogos', 1],
      ['3D', 2],
      ['VR', 1],
      ['Sites', 1],
    ]);
  });

  it('lets one case belong to several filters', () => {
    expect(filterByTag(cases, '3D').map((entry) => entry.id)).toEqual(['a', 'b']);
    expect(filterByTag(cases, null)).toHaveLength(4);
  });

  it('builds a readable slug without accents', () => {
    expect(slugify('Nestlé: corrida no totem!')).toBe('nestle-corrida-no-totem');
    expect(caseSlug(item({ slug: 'atvos' }))).toBe('atvos');
    expect(caseSlug(item({ id: 'uuid-9', slug: null }))).toBe('uuid-9');
  });

  it('sends a case that only has an external link straight to that link', () => {
    expect(hasCasePage(item({ projectUrl: 'https://example.com' }))).toBe(false);
  });

  it('gives a page to cases with content to show', () => {
    expect(hasCasePage(item({}))).toBe(true);
    expect(hasCasePage(item({ projectUrl: 'https://example.com', gameUrl: 'https://game.example.com' }))).toBe(true);
    expect(hasCasePage(item({ projectUrl: 'https://example.com', highlights: [{ title: 'a', text: 'b' }] }))).toBe(true);
  });

  it('cleans tags typed in the admin', () => {
    expect(parseTags(' Jogo, 3D ,, jogo, Unity ')).toEqual(['Jogo', '3D', 'Unity']);
  });

  it('keeps only complete highlights from untrusted database JSON', () => {
    expect(parseHighlights([{ title: ' Objetivo ', text: ' Pontuar ' }, { title: '', text: 'x' }, null, 'y'])).toEqual([
      { title: 'Objetivo', text: 'Pontuar' },
    ]);
    expect(parseHighlights({})).toEqual([]);
  });
});
