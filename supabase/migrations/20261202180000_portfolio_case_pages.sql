-- Campos das páginas de projeto. Só acrescenta; o site publicado antes desta migração continua funcionando.
-- As permissões e políticas RLS existentes valem para a tabela inteira, incluindo as colunas novas.
alter table public.portfolio_cases
  add column if not exists slug text
    constraint portfolio_cases_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  add column if not exists summary text
    constraint portfolio_cases_summary_length check (char_length(summary) <= 200),
  add column if not exists tags text[] not null default '{}'
    constraint portfolio_cases_tags_limit check (cardinality(tags) <= 8),
  add column if not exists accent_color text
    constraint portfolio_cases_accent_format check (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  add column if not exists role_text text
    constraint portfolio_cases_role_length check (char_length(role_text) <= 120),
  add column if not exists format_text text
    constraint portfolio_cases_format_length check (char_length(format_text) <= 300),
  add column if not exists highlights jsonb not null default '[]'
    constraint portfolio_cases_highlights_array check (jsonb_typeof(highlights) = 'array'),
  add column if not exists photo_path text,
  add column if not exists preview_path text,
  add column if not exists featured boolean not null default false;

create unique index if not exists portfolio_cases_slug_key on public.portfolio_cases (slug);

-- Coluna de texto anterior às categorias: o admin grava category_id, então ela não pode ser obrigatória.
alter table public.portfolio_cases alter column category drop not null;

-- Libera prévias curtas em vídeo no mesmo bucket das capas, com o mesmo limite de 10 MB.
update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4']::text[]
where id = 'portfolio-covers';
