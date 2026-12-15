# Documentação do Gastômetro

Esta pasta concentra a documentação principal do projeto.

## Índice

### Documentação Principal

- [**SPEC.md**](./SPEC.md) — Guia oficial para tomada de decisão de produto, arquitetura, design e processo. Leitura obrigatória antes de propor mudanças.
- [**STACK_MAINTENANCE.md**](./STACK_MAINTENANCE.md) — Fontes de verdade e procedimento para atualizar Expo, React Native, React, Node/npm e versão do aplicativo.
- [**CHANGELOG.md**](./CHANGELOG.md) — Histórico de versões com descrição de funcionalidades, correções, impactos e compatibilidade.
- [**WEB_DEPLOY.md**](./WEB_DEPLOY.md) — Instruções de build, deploy e troubleshooting para a versão web estática (GitHub Pages).
- [**WEB_E2E.md**](./WEB_E2E.md) — Preparação e execução dos testes E2E web, incluindo comparação de preços e backup/restauração com dados representativos.

### Mini-specs

- [**specs/README.md**](./specs/README.md) — Índice de mini-specs organizadas por status (planejadas, ativas, implementadas).
- [**specs/planned/**](./specs/planned/) — Funcionalidades planejadas aguardando implementação.
- [**specs/active/**](./specs/active/) — Funcionalidades em desenvolvimento ou evolução contínua.
- [**specs/done/**](./specs/done/) — Funcionalidades implementadas e referências de decisões incorporadas.

### Relatórios

- [**coverages/README.md**](./coverages/) — Relatórios de cobertura de testes exportados em CSV (histórico de execuções).

## Convenções

- Toda documentação deve ser escrita em PT-BR incluindo acentuações e caracteres especiais.
- Consulte o `docs/SPEC.md` antes de alterar produto, UX, persistência ou dependências.
- Use as mini-specs em `docs/specs/`, organizadas em `planned/`, `active/` e `done/`, para funcionalidades planejadas ou mudanças maiores.
- Registre decisões relevantes no `docs/CHANGELOG.md` quando houver versão nova.
- Todas as interfaces TypeScript do projeto devem ser definidas em `src/interfaces/`.
- Componentes devem permanecer pequenos, focados em responsabilidade única e composição.
- Funções e regras de negócio devem ser desacopladas dos componentes sempre que possível, priorizando `src/utils/`, `src/services/` e helpers de store.

## Fluxo de Atualização de Documentação

### Para Novas Features

1. Crie uma mini-spec em `docs/specs/planned/` com prefixo numérico sequencial (`NN-nome.md`).
2. Discuta o escopo, dados persistidos, telas afetadas e critérios de aceite.
3. Ao implementar, mude a mini-spec para `docs/specs/active/`.
4. Após conclusão, mude para `docs/specs/done/` e atualize o status.
5. Registre o que foi aprendido/mudado na mini-spec como referência futura.

### Para Mudanças de Arquitetura

1. Atualize a seção correspondente em `docs/SPEC.md`.
2. Adicione nota em `docs/CHANGELOG.md` se for release pública.
3. Preserve retrocompatibilidade ou documente breaking changes explicitamente.

### Para Releases

1. Execute `npm run new-version` para criar a versão.
2. Preencha a descrição da release em `docs/CHANGELOG.md`.
3. Verifique se `package.json`, `app.config.js` e `build.gradle` foram atualizados.
4. Confirme que testes passam: `npm run test` e cobertura está ≥80%.

Observação:

- O fluxo não-interativo aceita `npm run new-version -- <tipo|versão> "<texto do changelog>" [n|no|no-commit]`, com `1` (patch), `2` (minor), `3` (major) ou uma versão exata `X.Y.Z`, como `2.1.0`. A opção `4` abre o prompt de versão manual.
- Quando usado `n`, `no` ou `no-commit`, o script atualiza versão/changelog sem commit e sem push.

## Histórico de validações automatizadas

A medição numérica de cobertura mais recente publicada é o workflow `46458774542`, no commit `23362a6c18927ad08e3d26ff2ee729443759caa3` (30/11/2026), com o projeto na versão `1.13.1`. Os números abaixo descrevem exclusivamente aquela execução histórica.

| Métrica | Resultado da execução |
| --- | ---: |
| Testes | 544 passando (81 suítes) |
| Cobertura de linhas | 96,48% |
| Cobertura de branches | 88,08% |
| Cobertura de statements | 94,61% |
| Cobertura de funções | 95,28% |

A revalidação de 15/12/2026 ocorreu no workflow `49560045071`, commit `d4fadcee18fdc3a38535caede6edaa499b65b860`: TypeScript, Biome, Jest completo com exportação CSV, suítes críticas isoladas, acessibilidade/contraste WCAG AA, Expo Doctor, consistência documental, verificação de versão, E2E web SPA e CodeQL foram aprovados. O job Android `Build and Release` foi cancelado, sem confirmação de APK. Essa validação antecede os commits documentais posteriores desta PR; o HEAD atual ainda precisa de CI aprovado. A execução `46021328819` permanece no histórico como medição anterior. Consulte `coverages/README.md` para a cronologia e os artefatos.
