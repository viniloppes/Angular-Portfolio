import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, inject, OnInit, PLATFORM_ID, QueryList, ViewChild, ViewChildren, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../core/admin-auth.service';
import { PortfolioCategory } from '../../core/portfolio-category';
import { PortfolioCategoryService } from '../../core/portfolio-category.service';
import { PortfolioDataService } from '../../core/portfolio-data.service';
import { CaseHighlight, PortfolioCase, PortfolioCaseFiles, PortfolioCaseInput } from '../../core/portfolio-case';
import { parseHighlights, parseTags, slugify } from '../../core/case-catalog';

function optionalHttpsUrl(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '').trim();
  if (!value) return null;

  try {
    return new URL(value).protocol === 'https:' ? null : { httpsUrl: true };
  } catch {
    return { httpsUrl: true };
  }
}

function optionalYouTubeUrl(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '').trim();
  if (!value) return null;

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === 'https:' && (host === 'youtu.be' || host === 'youtube.com' || host.endsWith('.youtube.com'))
      ? null
      : { youtubeUrl: true };
  } catch {
    return { youtubeUrl: true };
  }
}

type FileKind = keyof PortfolioCaseFiles;

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const FILE_RULES: Record<FileKind, { types: string[]; typeError: string }> = {
  thumbnail: { types: IMAGE_TYPES, typeError: 'Escolha uma imagem JPG, PNG, WebP ou GIF.' },
  photo: { types: IMAGE_TYPES, typeError: 'Escolha uma imagem JPG, PNG, WebP ou GIF.' },
  preview: { types: ['video/mp4'], typeError: 'Escolha um vídeo MP4.' },
};

@Component({
  selector: 'app-admin-cases',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-cases.html',
  styleUrls: ['./admin-cases.css', './admin-cases-page-fields.css'],
})
export class AdminCasesPage implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly portfolio = inject(PortfolioDataService);
  private readonly categoryService = inject(PortfolioCategoryService);
  private readonly auth = inject(AdminAuthService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);

  @ViewChild('editorDialog') private editorDialog?: ElementRef<HTMLDialogElement>;
  @ViewChildren('fileInput') private fileInputs?: QueryList<ElementRef<HTMLInputElement>>;

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(160)]],
    description: ['', [Validators.required, Validators.maxLength(10000)]],
    categoryId: ['', Validators.required],
    youtubeUrl: ['', optionalYouTubeUrl],
    gameUrl: ['', optionalHttpsUrl],
    projectUrl: ['', optionalHttpsUrl],
    sortOrder: [1, [Validators.required, Validators.min(1), Validators.max(9999)]],
    slug: ['', [Validators.maxLength(80), Validators.pattern(/^[a-z0-9]+(-[a-z0-9]+)*$/)]],
    summary: ['', Validators.maxLength(200)],
    tags: ['', Validators.maxLength(200)],
    accentColor: ['', Validators.pattern(/^#[0-9a-fA-F]{6}$/)],
    roleText: ['', Validators.maxLength(120)],
    formatText: ['', Validators.maxLength(300)],
    highlights: this.formBuilder.array<ReturnType<AdminCasesPage['highlightGroup']>>([]),
    featured: [false],
  });

  readonly cases = signal<PortfolioCase[]>([]);
  readonly categories = signal<PortfolioCategory[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly updatingStatusId = signal('');
  readonly loadError = signal('');
  readonly categoryLoadError = signal('');
  readonly formError = signal('');
  readonly statusMessage = signal('');
  editorMode: 'create' | 'edit' = 'create';
  editingCase: PortfolioCase | null = null;
  selectedFiles: PortfolioCaseFiles = {};
  fileErrors: Partial<Record<FileKind, string>> = {};
  thumbnailPreview = '';

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) void Promise.all([this.loadCases(), this.loadCategories()]);
  }

  imageUrl(path: string): string {
    return this.portfolio.imageUrl(path);
  }

  get selectableCategories(): PortfolioCategory[] {
    const selectedId = this.editingCase?.categoryId;
    return this.categories().filter((category) => category.isActive || category.id === selectedId);
  }
  get caseCount(): string {
    return String(this.cases().length).padStart(2, '0');
  }

  async loadCases(): Promise<void> {
    this.loading.set(true);
    this.loadError.set('');

    try {
      this.cases.set(await this.portfolio.getAdminCases());
    } catch (error) {
      this.loadError.set(this.describeError(error));
    } finally {
      this.loading.set(false);
    }
  }

  async loadCategories(): Promise<void> {
    this.categoryLoadError.set('');

    try {
      this.categories.set(await this.categoryService.getAdminCategories());
    } catch (error) {
      this.categoryLoadError.set(this.describeError(error));
    }
  }

  openCreate(): void {
    this.editorMode = 'create';
    this.editingCase = null;
    this.formError.set('');
    this.clearFiles();
    this.setHighlights([]);
    this.form.reset({
      categoryId: this.categories().find((category) => category.isActive)?.id ?? '',
      sortOrder: this.cases().length ? Math.max(...this.cases().map((item) => item.sortOrder)) + 1 : 1,
    });
    this.openDialog();
  }

  openEdit(item: PortfolioCase): void {
    this.editorMode = 'edit';
    this.editingCase = item;
    this.formError.set('');
    this.clearFiles();
    this.thumbnailPreview = this.portfolio.imageUrl(item.thumbnailUrl);
    this.setHighlights(item.highlights ?? []);
    this.form.reset({
      name: item.name,
      description: item.description,
      categoryId: item.categoryId,
      youtubeUrl: item.youtubeUrl ?? '',
      gameUrl: item.gameUrl ?? '',
      projectUrl: item.projectUrl ?? '',
      sortOrder: item.sortOrder,
      slug: item.slug ?? '',
      summary: item.summary ?? '',
      tags: (item.tags ?? []).join(', '),
      accentColor: item.accentColor ?? '',
      roleText: item.roleText ?? '',
      formatText: item.formatText ?? '',
      highlights: item.highlights ?? [],
      featured: item.featured ?? false,
    });
    this.openDialog();
  }

  addHighlight(): void {
    this.form.controls.highlights.push(this.highlightGroup({ title: '', text: '' }));
  }

  removeHighlight(index: number): void {
    this.form.controls.highlights.removeAt(index);
  }

  closeEditor(): void {
    this.editorDialog?.nativeElement.close();
    this.clearFiles();
  }

  onEditorClosed(): void {
    this.clearFiles();
  }

  handleEditorClick(event: MouseEvent): void {
    if (event.target === this.editorDialog?.nativeElement) this.closeEditor();
  }

  chooseFile(kind: FileKind, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    delete this.fileErrors[kind];

    if (!file) return;

    const rule = FILE_RULES[kind];
    const error = !rule.types.includes(file.type) ? rule.typeError : file.size > 10 * 1024 * 1024 ? 'O arquivo precisa ter no máximo 10 MB.' : '';
    if (error) {
      this.fileErrors[kind] = error;
      delete this.selectedFiles[kind];
      if (kind === 'thumbnail') this.releasePreview();
      input.value = '';
      return;
    }

    this.selectedFiles[kind] = file;
    if (kind === 'thumbnail') {
      this.releasePreview();
      this.thumbnailPreview = URL.createObjectURL(file);
    }
  }

  async saveCase(): Promise<void> {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const { thumbnail } = this.selectedFiles;
    if (this.editorMode === 'create' && !thumbnail) {
      this.fileErrors.thumbnail = 'Adicione uma imagem de capa para criar o case.';
      return;
    }

    this.formError.set('');
    this.statusMessage.set('');
    this.saving.set(true);

    try {
      const input = this.buildInput();
      if (this.editorMode === 'edit' && this.editingCase) {
        await this.portfolio.updateCase(this.editingCase.id, input, { ...this.selectedFiles });
        this.statusMessage.set('Case atualizado.');
      } else if (thumbnail) {
        await this.portfolio.createCase(input, { ...this.selectedFiles, thumbnail });
        this.statusMessage.set('Case criado e publicado.');
      }

      this.closeEditor();
      await this.loadCases();
    } catch (error) {
      this.formError.set(this.describeError(error));
    } finally {
      this.saving.set(false);
    }
  }

  async setCaseActive(item: PortfolioCase, isActive: boolean): Promise<void> {
    if (!isActive && (!isPlatformBrowser(this.platformId) || !window.confirm('Desativar "' + item.name + '"? O case poderá ser reativado depois.'))) return;

    this.updatingStatusId.set(item.id);
    this.statusMessage.set('');
    this.loadError.set('');

    try {
      await this.portfolio.setCaseActive(item.id, isActive);
      this.statusMessage.set(isActive ? 'Case reativado.' : 'Case desativado.');
      await this.loadCases();
    } catch (error) {
      this.loadError.set(this.describeError(error));
    } finally {
      this.updatingStatusId.set('');
    }
  }

  async signOut(): Promise<void> {
    try {
      await this.auth.signOut();
    } finally {
      await this.router.navigateByUrl('/admin');
    }
  }

  private openDialog(): void {
    this.statusMessage.set('');
    queueMicrotask(() => this.editorDialog?.nativeElement.showModal());
  }

  private buildInput(): PortfolioCaseInput {
    const value = this.form.getRawValue();
    return {
      ...value,
      slug: value.slug || slugify(value.name),
      tags: parseTags(value.tags),
      highlights: parseHighlights(value.highlights),
    };
  }

  private highlightGroup(highlight: CaseHighlight) {
    return this.formBuilder.nonNullable.group({
      title: [highlight.title, Validators.maxLength(40)],
      text: [highlight.text, Validators.maxLength(300)],
    });
  }

  private setHighlights(highlights: CaseHighlight[]): void {
    const rows = this.form.controls.highlights;
    rows.clear();
    for (const highlight of highlights) rows.push(this.highlightGroup(highlight));
  }

  private clearFiles(): void {
    this.selectedFiles = {};
    this.fileErrors = {};
    this.fileInputs?.forEach((input) => (input.nativeElement.value = ''));
    this.releasePreview();
  }

  private releasePreview(): void {
    if (this.thumbnailPreview.startsWith('blob:')) URL.revokeObjectURL(this.thumbnailPreview);
    this.thumbnailPreview = '';
  }

  private describeError(error: unknown): string {
    if (error && typeof error === 'object' && 'message' in error) {
      const failure = error as { message: string; code?: string };
      if (failure.code === '42501') return 'Esta conta ainda não tem permissão de administrador.';
      if (failure.code === '23505') return 'Já existe um case com este endereço. Escolha outro.';
      if (failure.message.toLowerCase().includes('jwt expired')) return 'Sua sessão expirou. Entre novamente para continuar.';
      return failure.message;
    }

    return error instanceof Error ? error.message : 'Ocorreu um erro. Tente novamente.';
  }
}


