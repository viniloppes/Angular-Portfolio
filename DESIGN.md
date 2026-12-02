# Design

Portfólio em bento branco: a cor forte vem das imagens dos projetos; a interface fica neutra.

## Cores

| Uso | Token | Valor |
|---|---|---|
| Fundo | `--paper` | `#ffffff` |
| Texto | `--ink` | `#17130f` |
| Texto secundário | `--muted-ink` | `#5e5953` |
| Superfície dos cards | `--surface-muted` / `--surface-hover` | `#f5f5f4` / `#ecebe9` |
| Linhas | `--border` | `#e0dedb` |
| Âmbar (blocos do autor) | `--amber-500` | `#f58a07`, sempre com texto `--ink` |
| Âmbar como texto | `--accent-ink` | `#9a4a00` |

A cor de cada projeto (`accent_color`) aparece só na seta do destaque e nos títulos de "Como funciona".

## Forma e tipo

Schibsted Grotesk 400 a 900. Raio de 20px nos blocos, 16px entre eles, largura máxima de 85rem.
Sem sombras nos cards, sem texto pequeno acima de títulos.

## Movimento

Tudo parado por padrão. A prévia em vídeo toca no hover ou foco do card. Na página do case ela inicia sozinha,
salvo com movimento reduzido, e o clique na mídia pausa. Entre card e case há View Transition da imagem;
com movimento reduzido fica só o esmaecimento.

## Exceção

O Snake roda numa tela escura própria (`.arcade`); os tokens escuros valem só dentro dela.
