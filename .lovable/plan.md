
Plano de execução — preservando 100% dos dados atuais (nomes, descrições, projetos, categorias, imagens).

## 1. Seção Projetos como área de trabalho com pastas

- Página pública `/projects` passa a ter dois estados:
  - **Estado inicial (pastas)**: grade de pastas, uma por categoria ativa, com contagem de projetos. Categoria "Sem categoria" agrupa projetos sem `category_id`, mostrada apenas se houver itens.
  - **Estado aberto (categoria)**: ao clicar numa pasta, mostra os projetos daquela categoria em grade/lista, com breadcrumb "Projetos › Nome da pasta" e botão voltar.
- Transição suave via `AnimatePresence` (fade + slide leve). A janela "Luna" atual é mantida como moldura, mas o conteúdo interno alterna entre os dois estados.
- Ao clicar num projeto, mantém o mesmo `ProjectDialog` já existente.
- URL: usa search param `?cat=<slug>` para permitir voltar/compartilhar (sem nova rota).

## 2. Fallback para projetos sem imagem

- `FolderGlyph`: já tem fallback (ícone pasta). Mantido.
- `ProjectCard` (nova grade dentro da pasta): quando não há `banner_url` nem `icon_url`, renderiza um card só de texto (título + descrição + tags), sem espaço vazio de imagem. Quando só falta banner, usa ícone/inicial em um bloco compacto.
- Dialog: banner vira um bloco gradiente compacto (h reduzida) quando não há `banner_url`.

## 3. Suporte PT/EN nos projetos

- **Migração** aditiva (não destrói dados): adiciona colunas `name_pt`, `name_en`, `description_pt`, `description_en` em `public.projects`. Backfill: `name_pt := name`, `description_pt := description`. Colunas antigas `name`/`description` permanecem (usadas como fallback). Nenhum dado é apagado.
- Admin de projeto (`miguel.projects.tsx`): adiciona campos separados PT/EN para nome e descrição. Se o autor deixar EN vazio, o site usa PT como fallback.
- Front público lê via helper `pickLocalized(project, locale)` que retorna `{ name, description }` com fallback seguro.

## 4. Admin de categorias/pastas

- Página `/miguel/categories` já existe (criar/editar/remover). Vou revisar/melhorar apenas se faltar algo essencial (ordem, ativo). No editor de projeto o campo "Categoria" já existe — mantido.

## 5. Performance mobile

- Detectar mobile (`useIsMobile`) e:
  - Desabilitar `SmoothScroll` / efeitos pesados em mobile.
  - Reduzir animações da capa 3D do player em mobile (menor amplitude, sem faixa de luz animada).
  - `loading="lazy"` + `decoding="async"` em todas as `<img>` de projetos/capas.
  - Reduzir `blur/backdrop-filter` em mobile via classe utilitária.
  - Evitar `motion` pesados em listas grandes no mobile (usar transições CSS).

## 6. Contato no mobile — Currículo + LinkedIn

- Garantir que `contact.links` aceita `resume` e `linkedin` como itens configuráveis; quando `value`/`url` estão vazios, o item some (não quebra layout). Adicionar entradas padrão em `pt.ts`/`en.ts` marcadas `hidden: true` até o autor preencher. Layout mobile revisado para stack limpo.

## 7. Texto abaixo do player

- Atualizar `pt.ts` (e `en.ts` com tradução) para:
  - PT: "As músicas listadas aqui fazem parte das minhas favoritas/salvas no Spotify. Clique em uma capa para ouvir por lá."
  - EN: "The tracks listed here are among my favorites/saved on Spotify. Click a cover to listen there."
- Renderizar em `MusicPlayerWidget` com tipografia pequena/discreta.

## 8. Regras gerais

- **Nenhum** `DROP`, `DELETE` ou `UPDATE` destrutivo. Migração só adiciona colunas + backfill copiando valores existentes.
- Código antigo continua funcionando via fallback.

## Detalhes técnicos

- Migração SQL:
  ```sql
  ALTER TABLE public.projects
    ADD COLUMN IF NOT EXISTS name_pt text,
    ADD COLUMN IF NOT EXISTS name_en text,
    ADD COLUMN IF NOT EXISTS description_pt text,
    ADD COLUMN IF NOT EXISTS description_en text;
  UPDATE public.projects SET name_pt = COALESCE(name_pt, name) WHERE name_pt IS NULL;
  UPDATE public.projects SET description_pt = COALESCE(description_pt, description) WHERE description_pt IS NULL;
  ```
- Novo componente: `ProjectsFolders` + `CategoryContents` em `src/features/projects/`.
- Helper: `src/features/projects/localize.ts`.
- Types: estender `Project` em `src/features/admin/types.ts` com os novos campos opcionais.
- Player: pequeno `<p>` com `text-xs text-white/50` abaixo da capa.

Arquivos tocados (aprox.):
- `supabase/migrations/*.sql` (novo)
- `src/features/admin/types.ts`
- `src/features/projects/usePublicProjects.ts` + novo `localize.ts`
- `src/routes/projects.tsx` (refatoração da visualização)
- `src/routes/miguel.projects.tsx` (campos PT/EN)
- `src/components/site/MusicPlayerWidget.tsx` (texto + reduzir anim mobile)
- `src/components/site/SmoothScroll.tsx` (desligar em mobile)
- `src/content/pt.ts`, `src/content/en.ts` (texto do player + labels de folders)
- `src/routes/contact.tsx` (mobile stack, itens vazios ocultos)

Confirma para eu executar?
