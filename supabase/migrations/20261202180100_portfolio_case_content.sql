-- Conteúdo do redesign. Aplicar junto com o deploy: os caminhos /assets/projects/*.webp e *.mp4 vêm no build.

insert into public.portfolio_cases (
  id, name, slug, summary, description, category, category_id, thumbnail_path, photo_path, preview_path,
  tags, accent_color, role_text, format_text, highlights, featured, sort_order, ativo
)
select
  new_case.id::uuid, new_case.name, new_case.slug, new_case.summary, new_case.description,
  categories.name, categories.id, new_case.thumbnail_path, new_case.photo_path, new_case.preview_path,
  new_case.tags, new_case.accent_color, 'Programação em Unity minha, do começo ao fim.', new_case.format_text,
  new_case.highlights::jsonb, true, new_case.sort_order, 1
from (
  values
    (
      'a0000000-0000-4000-8000-000000000006',
      'Nestlé: corrida no totem',
      'nestle-corrida-no-totem',
      'Corrida em totem vertical, para uma ou duas pessoas.',
      'Jogo de corrida em tela vertical para ativação da Nestlé Nutrition & Health. Uma ou duas pessoas disputam o maior placar.',
      'Game',
      '/assets/projects/nestle.webp',
      '/assets/projects/nestle.webp',
      '/assets/projects/nestle-preview.mp4',
      array['Jogo', '3D', 'Totem', 'Unity'],
      '#1b3a80',
      'Totem com tela vertical, partida de dois minutos.',
      '[{"title":"Objetivo","text":"Conseguir o máximo de pontos."},{"title":"Jogadores","text":"Uma ou duas pessoas ao mesmo tempo."},{"title":"Coleta","text":"Vitaminas, minerais, A2, B. lactis e B. infantis, em até dois minutos."}]',
      1
    ),
    (
      'a0000000-0000-4000-8000-000000000007',
      'Atvos: tênis no estande',
      'atvos-tenis-no-estande',
      'Tênis com raquete de verdade em um estande. Rebata energia limpa.',
      'Instalação interativa em um estande. A pessoa segura uma raquete real e rebate, na tela, as fontes de energia limpa da marca.',
      'Game',
      '/assets/projects/atvos.webp',
      '/assets/projects/atvos-rules.webp',
      '/assets/projects/atvos-preview.mp4',
      array['Jogo', '3D', 'Instalação', 'Unity'],
      '#a93608',
      'Estande, raquete real com controle acoplado, partida de um minuto.',
      '[{"title":"Objetivo","text":"Acumular pontos pela energia limpa."},{"title":"Pontua","text":"Rebater Etanol, Biometano e Energia Elétrica Atvos."},{"title":"Atenção","text":"Acertar o dióxido de carbono tira pontos."}]',
      2
    ),
    (
      'a0000000-0000-4000-8000-000000000008',
      'Libbs: Hub de Inovação',
      'libbs-hub-de-inovacao',
      'Experiência em realidade virtual, com as mãos em um laboratório.',
      'Um laboratório virtual em que a pessoa escolhe por onde começar, mexe nos painéis com as mãos e descobre como a inovação acontece.',
      'Interactive',
      '/assets/projects/libbs.webp',
      '/assets/projects/libbs-welcome.webp',
      '/assets/projects/libbs-preview.mp4',
      array['VR', '3D', 'Unity'],
      '#0b6b47',
      'Experiência em realidade virtual.',
      '[{"title":"Escolha","text":"Explorar como a inovação acontece ou os lançamentos 2026."},{"title":"Interaja","text":"Juntar ícones e tocar nos painéis com as mãos."},{"title":"Descubra","text":"Misturar as substâncias dos frascos e ver quantos projetos estão em desenvolvimento."}]',
      3
    )
) as new_case (
  id, name, slug, summary, description, category_name, thumbnail_path, photo_path, preview_path,
  tags, accent_color, format_text, highlights, sort_order
)
join public.portfolio_categories as categories on categories.name = new_case.category_name
on conflict (id) do nothing;

-- Cases anteriores. Valores originais, para reverter se preciso:
--   ...001 "Beauty Clinic Website" (ordem 1), ...002 "Mother's Day Promotion Website" (2), ...003 "Flash Cards" (3),
--   ...004 "Fruit Ninja Prototype" (4), ...005 "Pacman" (5); capas em /assets/projects/*.png.
-- "slug is null" impede sobrescrever edições feitas depois no admin.
update public.portfolio_cases as cases
set name = changes.name,
    slug = changes.slug,
    summary = changes.summary,
    tags = changes.tags,
    thumbnail_path = changes.thumbnail_path,
    sort_order = changes.sort_order
from (
  values
    ('a0000000-0000-4000-8000-000000000004', 'Fruit Ninja', 'fruit-ninja', 'Protótipo jogável no navegador.',
      array['Jogo', '3D', 'Unity', 'Protótipo'], '/assets/projects/fruitninja.webp', 4),
    ('a0000000-0000-4000-8000-000000000005', 'Pacman', 'pacman', 'Movimento em grade, colisão e IA.',
      array['Jogo', 'C#', 'WPF', 'Estudo'], '/assets/projects/pacman-wpf.webp', 5),
    ('a0000000-0000-4000-8000-000000000001', 'Edna Lopes Estética', 'edna-lopes-estetica', 'Site de apresentação da clínica.',
      array['Site', 'Angular', 'Bootstrap'], '/assets/projects/beauty-clinic.webp', 6),
    ('a0000000-0000-4000-8000-000000000002', 'Campanha de Dia das Mães', 'campanha-dia-das-maes', 'Página de promoção para a clínica.',
      array['Site', 'Campanha', 'Angular'], '/assets/projects/mothers-day.webp', 7),
    ('a0000000-0000-4000-8000-000000000003', 'Flash Cards', 'flash-cards', 'Perguntas e respostas em cartões.',
      array['App', 'Angular', 'Estudo'], '/assets/projects/flashcards-app.webp', 8)
) as changes (id, name, slug, summary, tags, thumbnail_path, sort_order)
where cases.id = changes.id::uuid
  and cases.slug is null;

-- O Fruit Ninja ganha página própria (jogo incorporado), então a descrição passa para português.
update public.portfolio_cases
set description = 'Três alvos bons e um alvo ruim surgem em posições aleatórias na parte de baixo da tela e são lançados para o alto com força e rotação aleatórias. Cada alvo é destruído quando o jogador clica nele ou quando sai da tela.'
where id = 'a0000000-0000-4000-8000-000000000004'
  and description like 'A list of three good target objects%';
