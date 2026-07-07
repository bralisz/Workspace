# Reestruturação de conteúdo — PT/EN centralizado

## Objetivo
Tirar todos os textos de dentro dos componentes e reuni-los em um único módulo de conteúdo, organizado por seção, com versão em português e inglês, fallback seguro e fácil expansão.

## Nova estrutura de arquivos

```text
src/content/
  index.ts          → API pública: getContent(locale), tipo SiteContent, fallback
  pt.ts             → siteContent.pt (todas as seções em PT-BR)
  en.ts             → siteContent.en (todas as seções em EN)
  types.ts          → tipos SiteContent / HeroContent / AboutContent / etc.
```

Cada arquivo de idioma exporta um objeto único com blocos nomeados por seção:

```text
hero, about, site, hobbies, work, community, beforeFollow,
projects, profile, contact, nav, footer, globals, notices
```

Cada bloco tem campos previsíveis: `section`, `title`, `subtitle`, `description`,
`paragraphs[]`, `badge`, `note`, `buttonText`, `buttonUrl`, `items[]`, `smallText`.

## Seção de contato (reformulada)

`contact` passa a expor:
- `title`, `subtitle`, `description`, `intro`, `helperText`
- `form`: todos os labels, placeholders, mensagens de sucesso/erro, opções do select `subject`
- `resume`: título, botão, aviso condicional
- `links[]`: lista editável de contatos/redes (`{ id, label, value, url, helper, hidden? }`) — reordenável e ocultável sem tocar em componente

## Camada de consumo

- `src/lib/i18n.tsx` deixa de carregar um dicionário flat e passa a expor:
  - `useContent()` → devolve o bloco tipado do idioma atual (`SiteContent`)
  - `useT()` mantido para chaves curtas globais (nav, botões), lendo de `content.globals` / `content.nav`
  - Fallback: se `en.section.field` estiver vazio, cai em `pt.section.field`; nunca mostra `undefined`
- Overrides do admin (`i18n_overrides`) migram para overrides por caminho (`hero.title`, `contact.form.send`, etc.) aplicáveis a qualquer idioma; painel `/miguel/texts` reconstruído para navegar por seção → campo.

## Refatoração de componentes

Substituir strings hardcoded e chamadas `t("home.s0X…")` por leitura direta do bloco:

- `HomeContent.tsx` → `useContent().hero` + `useContent().about` etc. (map dos 7 blocos)
- `Sidebar.tsx`, `MusicPlayerWidget.tsx`, `LanguageToggle.tsx` → `content.nav`, `content.globals.player`
- `routes/projects.tsx`, `routes/profile.tsx`, `routes/contact.tsx` → blocos correspondentes
- `routes/index.tsx` + demais rotas → `head()` também lê `content.<page>.meta` (title/description/og)

Componentes ficam puramente visuais; nenhum texto fixo permanece.

## Admin

`/miguel/texts` reescrito para:
- listar seções na ordem do site
- para cada campo, mostrar valor PT e valor EN lado a lado
- salvar em `i18n_overrides` como objeto aninhado `{ pt: {...}, en: {...} }`
- botão “restaurar padrão” por campo e por seção

`/miguel/hero` continua responsável só pelo estilo tipográfico do título hero.

## Detalhes técnicos

- Tipos estritos: `SiteContent` derivado de `typeof pt` para garantir que `en` implemente exatamente os mesmos campos (TS acusa faltas).
- `paragraphs` como `string[]` para permitir adicionar/remover parágrafos sem mexer no JSX.
- `items` como array de objetos tipados por seção (ex.: `HobbyItem`, `ContactLink`, `WorkHighlight`).
- Fallback implementado em `getContent`: `deepMerge(pt, en)` no lado EN, garantindo que campo faltando cai em PT.
- Overrides aplicados por caminho em `getContent`, sem quebrar tipos (aplicação shallow por seção/campo).
- Nenhum componente lê `localStorage` no SSR; o provedor de i18n já lida com isso.

## Passos de execução

1. Criar `src/content/{types,pt,en,index}.ts` com todo o conteúdo atual migrado.
2. Adaptar `src/lib/i18n.tsx` para expor `useContent()` + fallback + overrides aninhados; manter `useT()` como atalho.
3. Refatorar componentes/rotas listados acima para consumir `useContent()`; remover strings duplicadas.
4. Atualizar `head()` de cada rota para ler metadados do bloco correspondente.
5. Reescrever `/miguel/texts` para o novo editor PT+EN por seção.
6. Ajustar `PT_DEFAULTS`/consumidores restantes; remover código morto do dicionário flat.
7. Verificar build e navegar PT↔EN nas páginas principais.

## Fora do escopo
- Nenhuma mudança visual, de layout, de animação ou de rotas públicas.
- Nenhuma alteração em uploads, música, cursor, autenticação ou schema do banco.
- Manter comportamento atual do toggle PT/EN e do admin login.
