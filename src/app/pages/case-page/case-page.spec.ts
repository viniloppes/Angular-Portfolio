import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { PortfolioCase } from '../../core/portfolio-case';
import { PortfolioDataService } from '../../core/portfolio-data.service';
import { CasePage } from './case-page';

const base: PortfolioCase = {
  id: '1',
  name: 'Atvos: tênis no estande',
  slug: 'atvos',
  summary: 'Jogado com raquete real.',
  description: 'Instalação interativa em um estande.',
  category: 'Game',
  categoryId: 'c',
  thumbnailUrl: '/assets/projects/atvos.webp',
  previewUrl: '/assets/projects/atvos-preview.mp4',
  highlights: [{ title: 'Objetivo', text: 'Acumular pontos.' }],
  tags: ['Jogo'],
  sortOrder: 1,
  isActive: true,
};
const next: PortfolioCase = { ...base, id: '2', name: 'Nestlé: corrida no totem', slug: 'nestle', sortOrder: 2 };
const externalOnly: PortfolioCase = {
  ...base,
  id: '3',
  slug: 'site',
  previewUrl: null,
  highlights: [],
  projectUrl: 'https://example.com',
  sortOrder: 3,
};

describe('CasePage', () => {
  let fixture: ComponentFixture<CasePage>;

  async function render(slug: string, cases: PortfolioCase[] = [base, next, externalOnly]): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [CasePage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ slug })) } },
        {
          provide: PortfolioDataService,
          useValue: { peekPublicCases: () => cases, getPublicCases: async () => cases, imageUrl: (path: string) => path },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CasePage);
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it('shows the case found by its slug', async () => {
    const element = await render('atvos');

    expect(element.querySelector('h1')?.textContent).toContain('Atvos: tênis no estande');
    expect(element.querySelector('dt')?.textContent).toContain('Objetivo');
    expect(element.querySelector('video')?.getAttribute('src')).toBe('/assets/projects/atvos-preview.mp4');
  });

  it('links to the next case that has a page, skipping external-only ones', async () => {
    const element = await render('nestle');

    expect(element.querySelector('.next')?.getAttribute('href')).toBe('/projects/atvos');
  });

  it('says so when the slug matches nothing', async () => {
    const element = await render('nao-existe');

    expect(element.querySelector('h1')?.textContent).toContain('Projeto não encontrado');
  });
});
