# Gastômetro

[![Release](https://img.shields.io/badge/Release-v1.13.0-blue)](docs/CHANGELOG.md)
[![Tests](https://img.shields.io/badge/Tests-automated-green)](docs/specs/active/05-testes-automatizados.md)

Aplicativo mobile para organizar listas de compras de supermercado de forma simples, offline e com foco em uso rápido durante a compra.

![Demonstração do aplicativo](.github/mobile.gif)

## O que o app faz hoje

- Gerencia múltiplas listas de compras com seleção de lista ativa.
- Cria, renomeia e remove listas de compras.
- Cria, edita e remove itens da lista de compras.
- Marca itens como coletados durante a compra.
- Calcula o total geral da lista com base em quantidade e preço.
- Exibe o total dos itens coletados ao lado do total geral.
- Aceita valores com vírgula ou ponto como separador decimal.
- Mantém os dados localmente no dispositivo, sem login e sem backend.
- Ordena os itens alfabeticamente.
- Compartilha a lista via WhatsApp.
- Importa uma lista copiada do WhatsApp quando ela segue o formato gerado pelo app.
- Ao colar uma lista na lista ativa, une automaticamente itens duplicados com mesmo nome e preço normalizados.
- Permite salvar itens com preço ou quantidade zerada.
- Bloqueia valores negativos em quantidade e preço nos fluxos manuais.
- Bloqueia itens duplicados na criação manual de item.
- Inclui uma calculadora de mercado para calcular preço por unidade.
- Possui lembretes locais por lista com suporte a notificações locais (quando disponível); ao tocar na notificação, o app seleciona a lista relacionada e volta para a tela principal.
- Possui central de lembretes com filtros por status.
- Gerencia contas a pagar em uma seção independente, com totais, vencimentos e persistência offline.
- Compara preços de produtos entre mercados, identifica todos os lugares empatados nas melhores e piores ofertas e calcula o custo da cesta completa quando todos os preços estão disponíveis.
- Sincroniza lembretes de forma idempotente, sem reagendar notificações válidas após alterações nos produtos.
- Valida e migra dados locais do carrinho e dos lembretes, preservando cópias de recuperação antes de reparos e informando o usuário sobre ocorrências.
- Exporta e restaura backup JSON versionado com listas, produtos, lembretes, contas e comparações de preços, por substituição ou mesclagem com resolução explícita de conflitos.
- Inclui rótulos e estados acessíveis nos principais controles, suíte unitária dedicada com testes de interação assistiva separados dos testes funcionais, auditoria axe-core WCAG A/AA inclusive com diálogos abertos e filtros de lembretes, diálogos web com nome acessível e estado modal, navegação E2E por teclado, verificação do indicador de foco e de controles sem corte horizontal com zoom de 200% e inventário automatizado de contraste WCAG AA. A validação manual com TalkBack, leitor de tela, teclado e ampliação foi concluída.

## Stack

- Expo SDK 58 (`expo ~58.1.0`).
- React Native 0.88.1.
- React 19.3.0.
- TypeScript ~6.0.3 com modo estrito.
- Expo Router para rotas.
- NativeWind/Tailwind para estilos.
- Zustand para estado global.
- AsyncStorage para persistência local.
- Node 24 conforme `.nvmrc` e npm 11.

O foco atual da plataforma é Android. A versão web compatível com GitHub Pages já está disponível com limitações documentadas.

Compatibilidade atual de plataforma:

- Android mínimo: API 29 (Android 10).
- Build Android local e preview priorizam arquitetura `arm64-v8a` para reduzir tamanho de artefato.
- Build de produção Android usa AAB (`app-bundle`) para distribuição mais eficiente.

## Em implementação (aguardando validação dos PRs)

- [Consistência e validação da documentação técnica](docs/specs/active/22-consistencia-documentacao-tecnica.md)

## Funcionalidades planejadas

As funcionalidades planejadas são documentadas em mini-specs dentro de [`docs/specs/planned/`](docs/specs/planned/):

- [Feedback com toast e disparo de lembretes na web](docs/specs/planned/23-feedback-toast-e-lembretes-web.md)

### Comparação de preços

A nova área permite cadastrar mercados, comparar preços por produto e ordenar os resultados por preço ou nome. A visão de cesta completa soma apenas lugares com preço informado para todos os itens; preços ausentes são exibidos como cesta incompleta, nunca como valor zero.

Funcionalidades concluídas recentemente:

- Testes E2E do roteamento web SPA com Playwright, cobrindo rotas profundas, refresh, navegação/histórico e fallback do GitHub Pages (mini-spec 14 em `docs/specs/done/`).
- Contas a pagar com cadastro, edição, baixa, exclusão, totais e destaque de vencidas (mini-spec 11 em `docs/specs/done/`).
- Sincronização idempotente de lembretes, com preservação de notificações válidas, reconciliação granular e limpeza resiliente de órfãos (mini-spec 18 em `docs/specs/done/`).
- Integridade e migração versionada dos dados locais, com validação, recuperação segura e proteção contra sobrescrita de dados inválidos ou de versões futuras (mini-spec 19 em `docs/specs/done/`).
- Backup e restauração local em JSON v2, abrangendo listas, lembretes, contas e comparação de preços, com migração v1, mesclagem com conflitos e rollback coordenado (mini-spec 20 em `docs/specs/done/`).
- Acessibilidade e usabilidade assistiva, com rótulos e estados acessíveis, testes dedicados, auditoria axe-core, navegação por teclado, zoom de 200%, contraste e validação manual concluída (mini-spec 21 em `docs/specs/done/`).

- Compatibilidade web com GitHub Pages (mini-spec 08 em `docs/specs/done/`).
- Múltiplas listas com gerenciamento dedicado (mini-spec 09 em `docs/specs/done/`).
- Notificações e lembretes locais (mini-spec 10 em `docs/specs/done/`).
- Service Worker para funcionamento offline em web (mini-spec 13 em `docs/specs/done/`).
- Refatoração de formulários para `react-hook-form` (mini-spec 16 em `docs/specs/done/`).

Consulte também o [guia de acessibilidade](docs/ACCESSIBILITY.md) para os critérios e a validação manual.

Antes de implementar uma feature maior, consulte o [`docs/SPEC.md`](docs/SPEC.md) e a mini-spec correspondente.

## Como usar

Baixe o APK mais recente pela página de releases:

[Releases do Gastômetro](https://github.com/StephHoel/gastometro/releases/latest)

Depois instale o APK no Android e abra o app. Não é necessário criar conta.

Observação de compatibilidade Android:

- O APK gerado para distribuição local prioriza dispositivos Android modernos com arquitetura arm64.

## Desenvolvimento

Instale as dependências:

```bash
npm install
```

Inicie o app com dev client:

```bash
npm run start
```

Outros comandos disponíveis:

```bash
npm run android
npm run ios
npm run web
npm run prebuild
npm run build:android
npm run build:local
npm run build:local:eas
npm run check:ts
npm run check:biome
npm run check:docs
npm run check:expo
npm run check:a11y:contrast
npm run deps:audit
```

Observações:

- `npm run web` inicia o app no modo web de desenvolvimento.
- `npm run build:android` usa EAS com o perfil `production` e gera AAB.
- `npm run build:local` gera APK local e move o artefato para `_apks/`.
- `npm run build:local:eas` executa build local via EAS.
- O diretório nativo `android/` pode ser gerado por `npm run prebuild` quando necessário.

## Web e GitHub Pages

O app possui suporte para build web estática compatível com GitHub Pages:

```bash
# Build web estática (GitHub Pages)
EXPO_PUBLIC_ROUTER_BASE=/gastometro npm run web:build

# Servir localmente para testar (requer http-server)
npm run web:serve

# Teste offline em modo dev (habilita SW apenas para teste)
npm run web:test:offline
```

**Notas sobre web:**

- A build web é gerada em `dist/` e é totalmente estática, sem necessidade de backend.
- O roteamento web é configurado via variável de ambiente `EXPO_PUBLIC_ROUTER_BASE=/gastometro` para funcionar corretamente no subdiretório do GitHub Pages.
- A build web registra Service Worker em produção e gera cache versionado para funcionamento offline após o primeiro carregamento online bem-sucedido.
- Para validação final de offline, priorize `npm run web:build` + `npm run web:serve` (ambiente estático equivalente ao deploy).
- `npm run web:test:offline` habilita tentativa de registro de Service Worker no servidor de desenvolvimento para depuração rápida, mas pode apresentar limitações de assets/escopo do próprio ambiente dev.
- Não usar `public/index.html` customizado neste projeto, pois isso pode impedir a injeção dos scripts do Expo e causar tela em branco no `npm run web`.
- APIs nativas sem suporte web possuem fallbacks:
  - **Clipboard:** usa a Clipboard API do navegador na web e fallback seguro em caso de erro.
  - **WhatsApp Sharing:** usa URL `wa.me` na web e fallback para deep link/web link no Android.
  - **AsyncStorage:** usa localStorage do navegador via react-native-web.
- Lembretes funcionam na web com persistência local e fallback in-app para itens pendentes, mas sem agendamento de notificação local do sistema.
- O tema escuro é preservado via CSS em web.
- Dados persistidos localmente funcionam tanto na web quanto no Android.
- O deploy para GitHub Pages é executado automaticamente pelo workflow `.github/workflows/deploy-web.yml` em pushes para `main`.
- Antes do primeiro deploy, habilite GitHub Pages em `Settings > Pages` com `Source: GitHub Actions` (senão o `actions/deploy-pages` retorna erro 404).
- A aplicação web está disponível em: **[https://stephhoel.github.io/gastometro/](https://stephhoel.github.io/gastometro/)**

### Testes E2E web

A suíte Playwright valida carregamento direto, atualização de rotas profundas, histórico do navegador, fallback SPA e um fluxo funcional de comparação de preços com cadastro de lugares e item, empates de ofertas e persistência após recarregar. Consulte [docs/WEB_E2E.md](docs/WEB_E2E.md) para preparar o navegador e executar os cenários com `npm run test:e2e:web`.

### Limitações web conhecidas

- Compartilhamento via WhatsApp na web usa `wa.me`/WhatsApp Web, sem deep link nativo equivalente ao Android.
- Clipboard na web depende de `navigator.clipboard`, permissões do navegador e contexto compatível (`https` ou `localhost`).
- Os dados da web ficam no storage local do navegador e podem ser perdidos ao limpar dados do site.
- Não existe sincronização entre dados da web e do Android.
- O primeiro carregamento da versão web ainda depende de internet para preencher o cache offline.
- O fallback de roteamento SPA no GitHub Pages depende de `404.html` + `sessionStorage`; com storage desabilitado, rotas profundas podem não ser restauradas.

## Qualidade e testes

O projeto possui uma suíte automatizada alinhada ao spec, com foco em regras de domínio, store, serviços e contrato:

- testes unitários;
- testes de store/estado;
- testes de componentes;
- testes de integração em serviços;
- testes de contrato/formato, especialmente para compartilhamento e importação via WhatsApp.

Execute os testes localmente com:

```bash
npm run test
```

Modo watch:

```bash
npm run test:watch
```

Cobertura:

```bash
npm run test:coverage
```

O Jest bloqueia a execução quando a cobertura global do código runtime fica abaixo de 80%. Na execução do workflow `46021328819` (27/11/2026), passaram 456 testes em 65 suítes, com 93,38% de cobertura em linhas, 91,81% em statements, 86,00% em branches e 90,00% em funções. TypeScript, Expo Doctor, CodeQL, verificação de versão e as três execuções do E2E Web também foram aprovados. O job de build Android iniciou após o E2E, mas foi cancelado durante `assembleRelease`; portanto, essa execução não produziu confirmação de build Android concluído. A validação manual da Spec 20 em Android e Web foi concluída.

Cobertura com exportação CSV:

```bash
npm run test:coverage:csv
```

O CSV é salvo em `docs/coverages/` com nome no formato `YYYY-MM-DD_HH-MM.csv`.
Header do arquivo: `File;% Stmts;% Branch;% Funcs;% Lines;Uncovered Line #s`.

Além dos testes, rode as verificações disponíveis quando fizer sentido:

```bash
npm run check:ts
npm run check:biome
npm run check:expo
npm run deps:audit
```

## Riscos técnicos atuais

- Cobertura de telas e fluxos de navegação ainda pode evoluir, apesar da boa cobertura de domínio e serviços.
- A importação de lista depende de um formato de texto rígido do WhatsApp.
- Fluxos de alerta dependem de referência global inicializada em runtime.

Mitigações já aplicadas no código:

- Validação de negativos em criação/edição manual e calculadora.
- Bloqueio de duplicados na criação manual de itens.
- União automática de duplicados por nome + preço normalizados ao colar na lista ativa.

## Diretrizes do projeto

Este repositório segue um fluxo spec-driven para orientar mudanças humanas e assistidas por IA.

- [`docs/SPEC.md`](docs/SPEC.md) é a referência principal de produto, arquitetura, UX, validações e processo.
- [`docs/STACK_MAINTENANCE.md`](docs/STACK_MAINTENANCE.md) define as fontes de verdade e o processo de atualização da stack.
- [`docs/specs/`](docs/specs/README.md) contém mini-specs organizadas por status em `planned/`, `active/` e `done/`.
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md) registra o histórico das versões.
- [`docs/WEB_DEPLOY.md`](docs/WEB_DEPLOY.md) detalha build/deploy da versão web no GitHub Pages.
- [`.github/copilot-instructions.md`](.github/copilot-instructions.md) orienta sugestões do GitHub Copilot.

Regras de desenvolvimento que devem ser reforçadas em qualquer alteração:

- Todas as interfaces TypeScript devem ser criadas e mantidas em `src/interfaces/`.
- Componentes devem ser pequenos, com responsabilidade única e composição de blocos reutilizáveis.
- Funções e regras de negócio devem ficar desacopladas dos componentes sempre que possível, priorizando `src/utils/`, `src/services/` e helpers de store.

Ao alterar comportamento de usuário, persistência, formato de WhatsApp ou compatibilidade, atualize a documentação relevante.

## Versionamento

Regras atuais:

- `patch`: correções e atualizações de stack.
- `minor`: novas funcionalidades.
- `major`: mudanças que possam quebrar comportamento, dados persistidos, importação/exportação ou compatibilidade.

Fluxo de criação de versão:

- Interativo: `npm run new-version`
- Não-interativo: `npm run new-version -- <tipo|versão> "<texto do changelog>" [n|no|no-commit]`
- Use `1` (patch), `2` (minor), `3` (major) ou uma versão exata no formato `X.Y.Z`. A opção `4` abre o prompt de versão manual.
- Exemplo: `npm run new-version -- 1 "Ajustes de documentação e scripts de release"`
- Exemplo com versão personalizada, sem commit/push automático: `npm run new-version -- 2.1.0 "Ajustes de documentação e scripts de release" no-commit`
- Quando o terceiro argumento for `n`, `no` ou `no-commit`, o script atualiza os arquivos de versão/changelog sem criar commit nem executar push.
- Branch de release: criar uma branch nova para versionamento **apenas se** o fluxo for iniciado na `main` (ex.: `chore/new-version-YYYY-MM-DD`).
- Se o fluxo já estiver sendo executado em uma branch de trabalho/release, reutilizar a branch atual e não criar outra.

Regra de Pull Request:

- Se o PR alterar arquivos em `src/` e/ou `tests/`, é obrigatório atualizar a versão do projeto.
- O check automático valida o campo `version` em `package.json` e `app.config.js`.
- Se a versão não for atualizada (ou ficar inconsistente entre os dois arquivos), o check falha e o merge fica bloqueado.

## Política de dependências

Para reduzir risco em atualizações:

- use Node 24 e npm 11;
- atualize o stack Expo em conjunto (`expo`, `expo-*`, `react`, `react-native`, `expo-router`);
- atualize outras bibliotecas em PRs pequenos;
- rode `npm run check:expo` e `npm run deps:audit` antes de publicar alterações de dependências.

O Dependabot abre PRs semanais para dependências npm.

## Contribuição

Contribuições são bem-vindas.

1. Consulte o [`docs/SPEC.md`](docs/SPEC.md).
2. Para features maiores, consulte a mini-spec correspondente ou crie uma nova em [`docs/specs/planned/`](docs/specs/planned/).
3. Crie uma branch para a alteração.
4. Faça commits pequenos e objetivos.
5. Abra um pull request descrevendo mudança, impacto e validação feita.

## Licença

Este projeto está licenciado sob a [MIT License](LICENSE).

## Suporte

Abra uma [issue](https://github.com/StephHoel/gastometro/issues) para relatar problemas ou sugerir melhorias.

## Agradecimentos

Agradecimento especial ao designer [Ivaneudo](https://github.com/Ivaneudo/).
