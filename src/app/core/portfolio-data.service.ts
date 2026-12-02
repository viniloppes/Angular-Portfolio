import { inject, Injectable } from '@angular/core';
import { parseHighlights } from './case-catalog';
import { PortfolioCase, PortfolioCaseFiles, PortfolioCaseInput } from './portfolio-case';
import { SupabaseClientService } from './supabase-client.service';

interface CaseRecord {
  id: string;
  name: string;
  description: string;
  category_id: string;
  thumbnail_path: string;
  youtube_url: string | null;
  game_url: string | null;
  project_url: string | null;
  slug: string | null;
  summary: string | null;
  tags: string[] | null;
  accent_color: string | null;
  role_text: string | null;
  format_text: string | null;
  highlights: unknown;
  photo_path: string | null;
  preview_path: string | null;
  featured: boolean | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  ativo: number;
  portfolio_categories: { name: string; ativo?: number } | null;
}

type PortfolioClient = Awaited<ReturnType<SupabaseClientService['getClient']>>;

const CASE_COLUMNS =
  'id, name, description, category_id, thumbnail_path, youtube_url, game_url, project_url, slug, summary, tags, accent_color, role_text, format_text, highlights, photo_path, preview_path, featured, sort_order, created_at, updated_at, ativo';
const PUBLIC_CASE_FIELDS = `${CASE_COLUMNS}, portfolio_categories!inner(name, ativo)`;
const ADMIN_CASE_FIELDS = `${CASE_COLUMNS}, portfolio_categories(name, ativo)`;

@Injectable({ providedIn: 'root' })
export class PortfolioDataService {
  private readonly supabase = inject(SupabaseClientService);
  private publicCases: PortfolioCase[] | null = null;

  /** Última lista pública carregada: as telas pintam na hora ao voltar, o que a transição entre elas precisa. */
  peekPublicCases(): PortfolioCase[] | null {
    return this.publicCases;
  }

  async getPublicCases(): Promise<PortfolioCase[]> {
    const client = await this.supabase.getClient();
    const { data, error } = await client
      .from('portfolio_cases')
      .select(PUBLIC_CASE_FIELDS)
      .eq('ativo', 1)
      .eq('portfolio_categories.ativo', 1)
      .order('sort_order', { ascending: true });

    if (error) throw error;
    this.publicCases = this.mapCases(data as unknown as CaseRecord[]);
    return this.publicCases;
  }

  async getAdminCases(): Promise<PortfolioCase[]> {
    const client = await this.supabase.getClient();
    const { data, error } = await client
      .from('portfolio_cases')
      .select(ADMIN_CASE_FIELDS)
      .order('sort_order', { ascending: true });

    if (error) throw error;
    return this.mapCases(data as unknown as CaseRecord[]);
  }

  async createCase(input: PortfolioCaseInput, files: PortfolioCaseFiles & { thumbnail: File }): Promise<PortfolioCase> {
    const client = await this.supabase.getClient();
    const paths = await this.uploadFiles(client, files);
    const { data, error } = await client
      .from('portfolio_cases')
      .insert({ ...this.toRecord(input), ...paths, ativo: 1 })
      .select(ADMIN_CASE_FIELDS)
      .single();

    if (error) throw error;
    return this.mapCase(data as unknown as CaseRecord);
  }

  async updateCase(id: string, input: PortfolioCaseInput, files: PortfolioCaseFiles = {}): Promise<PortfolioCase> {
    const client = await this.supabase.getClient();
    const paths = await this.uploadFiles(client, files);
    const { data, error } = await client
      .from('portfolio_cases')
      .update({ ...this.toRecord(input), ...paths })
      .eq('id', id)
      .select(ADMIN_CASE_FIELDS)
      .single();

    if (error) throw error;
    return this.mapCase(data as unknown as CaseRecord);
  }

  async setCaseActive(id: string, isActive: boolean): Promise<void> {
    const client = await this.supabase.getClient();
    const { error } = await client
      .from('portfolio_cases')
      .update({ ativo: isActive ? 1 : 0 })
      .eq('id', id);

    if (error) throw error;
  }

  imageUrl(path: string): string {
    return this.supabase.imageUrl(path);
  }

  private async uploadFiles(client: PortfolioClient, files: PortfolioCaseFiles) {
    const paths: Partial<Record<'thumbnail_path' | 'photo_path' | 'preview_path', string>> = {};
    if (files.thumbnail) paths.thumbnail_path = await this.upload(client, files.thumbnail);
    if (files.photo) paths.photo_path = await this.upload(client, files.photo);
    if (files.preview) paths.preview_path = await this.upload(client, files.preview);
    return paths;
  }

  private async upload(client: PortfolioClient, file: File): Promise<string> {
    const extension = file.name.match(/\.[a-z0-9]{1,8}$/i)?.[0].toLowerCase() ?? '';
    const path = `cases/${crypto.randomUUID()}${extension}`;
    const { error } = await client.storage.from('portfolio-covers').upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    });

    if (error) throw error;
    return path;
  }

  private toRecord(input: PortfolioCaseInput) {
    return {
      name: input.name.trim(),
      description: input.description.trim(),
      category_id: input.categoryId,
      youtube_url: input.youtubeUrl.trim() || null,
      game_url: input.gameUrl.trim() || null,
      project_url: input.projectUrl.trim() || null,
      sort_order: input.sortOrder,
      slug: input.slug.trim() || null,
      summary: input.summary.trim() || null,
      tags: input.tags,
      accent_color: input.accentColor.trim() || null,
      role_text: input.roleText.trim() || null,
      format_text: input.formatText.trim() || null,
      highlights: input.highlights,
      featured: input.featured,
    };
  }

  private mapCases(rows: CaseRecord[]): PortfolioCase[] {
    return rows.map((row) => this.mapCase(row));
  }

  private mapCase(row: CaseRecord): PortfolioCase {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      category: row.portfolio_categories?.name ?? '',
      categoryId: row.category_id,
      thumbnailUrl: row.thumbnail_path,
      youtubeUrl: row.youtube_url,
      gameUrl: row.game_url,
      projectUrl: row.project_url,
      slug: row.slug,
      summary: row.summary,
      tags: row.tags ?? [],
      accentColor: row.accent_color,
      roleText: row.role_text,
      formatText: row.format_text,
      highlights: parseHighlights(row.highlights),
      photoUrl: row.photo_path,
      previewUrl: row.preview_path,
      featured: row.featured ?? false,
      sortOrder: row.sort_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      isActive: row.ativo === 1,
    };
  }
}
