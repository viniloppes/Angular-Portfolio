import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { AdminAuthService } from '../../core/admin-auth.service';
import { PortfolioCase } from '../../core/portfolio-case';
import { PortfolioCategoryService } from '../../core/portfolio-category.service';
import { PortfolioDataService } from '../../core/portfolio-data.service';
import { AdminCasesPage } from './admin-cases';

const existing: PortfolioCase = {
  id: '1',
  name: 'Atvos: tênis no estande',
  description: 'Instalação interativa.',
  category: 'Game',
  categoryId: 'c',
  thumbnailUrl: '/assets/projects/atvos.webp',
  slug: 'atvos',
  summary: 'Jogado com raquete real.',
  tags: ['Jogo', '3D'],
  accentColor: '#a93608',
  roleText: 'Programação minha.',
  formatText: 'Estande.',
  highlights: [{ title: 'Objetivo', text: 'Pontuar.' }],
  featured: true,
  sortOrder: 2,
  isActive: true,
};

describe('AdminCasesPage', () => {
  const updateCase = vi.fn().mockResolvedValue(existing);
  const createCase = vi.fn().mockResolvedValue(existing);

  async function createPage(): Promise<AdminCasesPage> {
    HTMLDialogElement.prototype.showModal ??= () => undefined;
    HTMLDialogElement.prototype.close ??= () => undefined;

    await TestBed.configureTestingModule({
      imports: [AdminCasesPage],
      providers: [
        provideRouter([]),
        { provide: AdminAuthService, useValue: {} },
        { provide: PortfolioCategoryService, useValue: { getAdminCategories: async () => [] } },
        {
          provide: PortfolioDataService,
          useValue: { getAdminCases: async () => [existing], imageUrl: (path: string) => path, updateCase, createCase },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AdminCasesPage);
    await fixture.whenStable();
    return fixture.componentInstance;
  }

  beforeEach(() => vi.clearAllMocks());

  it('keeps every project-page field when an existing case is saved again', async () => {
    const page = await createPage();
    page.openEdit(existing);

    await page.saveCase();

    expect(updateCase).toHaveBeenCalledWith(
      '1',
      expect.objectContaining({
        slug: 'atvos',
        summary: 'Jogado com raquete real.',
        tags: ['Jogo', '3D'],
        accentColor: '#a93608',
        roleText: 'Programação minha.',
        formatText: 'Estande.',
        highlights: [{ title: 'Objetivo', text: 'Pontuar.' }],
        featured: true,
      }),
      {},
    );
  });

  it('builds the address from the name and drops incomplete rules', async () => {
    const page = await createPage();
    page.openCreate();
    page.form.patchValue({ name: 'Libbs: Hub de Inovação', description: 'VR.', categoryId: 'c', tags: 'VR, 3D, vr' });
    page.addHighlight();
    page.selectedFiles.thumbnail = new File(['x'], 'capa.webp', { type: 'image/webp' });

    await page.saveCase();

    expect(createCase).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'libbs-hub-de-inovacao', tags: ['VR', '3D'], highlights: [] }),
      expect.objectContaining({ thumbnail: expect.any(File) }),
    );
  });
});
