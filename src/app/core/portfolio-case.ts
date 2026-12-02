export interface CaseHighlight {
  title: string;
  text: string;
}

export interface PortfolioCase {
  id: string;
  name: string;
  description: string;
  category: string;
  categoryId: string;
  thumbnailUrl: string;
  youtubeUrl?: string | null;
  gameUrl?: string | null;
  projectUrl?: string | null;
  /** Rota interna de um jogo local (ver local-games.ts); o card navega para ela em vez de abrir um case. */
  routeUrl?: string | null;
  /** Endereço do case em /projects/:slug; sem slug, o id é usado. */
  slug?: string | null;
  /** Texto curto dos cards e do topo do case; sem ele, vale a descrição. */
  summary?: string | null;
  tags?: string[];
  /** Cor do projeto em hexadecimal, usada só em detalhes do case. */
  accentColor?: string | null;
  roleText?: string | null;
  formatText?: string | null;
  highlights?: CaseHighlight[];
  photoUrl?: string | null;
  /** MP4 curto e sem som, tocado no hover do card e no topo do case. */
  previewUrl?: string | null;
  /** Cases em destaque ocupam o bento do topo da Home. */
  featured?: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  isActive: boolean;
}

export interface PortfolioCaseInput {
  name: string;
  description: string;
  categoryId: string;
  youtubeUrl: string;
  gameUrl: string;
  projectUrl: string;
  sortOrder: number;
  slug: string;
  summary: string;
  tags: string[];
  accentColor: string;
  roleText: string;
  formatText: string;
  highlights: CaseHighlight[];
  featured: boolean;
}

export interface PortfolioCaseFiles {
  thumbnail?: File;
  photo?: File;
  preview?: File;
}
