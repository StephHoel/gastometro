# Gastômetro - Spec Driven Guide para IA

> Status: rascunho vivo. Este arquivo deve ser atualizado sempre que uma decisão de produto, arquitetura, design ou processo mudar.
>
> **Versão do App:** 1.13.1
> **Data:** 2026-11-30
> **Cobertura de Testes:** consulte os relatórios gerados por `npm run test:coverage` e `npm run test:coverage:csv`; percentuais não são mantidos manualmente neste guia.
> **Validação automatizada mais recente registrada (workflow `49560045071`, commit `d4fadcee18fdc3a38535caede6edaa499b65b860`, 2026-12-15):** TypeScript, Biome, Jest completo com exportação CSV, suítes críticas isoladas, acessibilidade/contraste WCAG AA, Expo Doctor, consistência documental, verificação de versão, E2E web SPA e CodeQL aprovados. O job Android `Build and Release` foi cancelado, sem confirmação de APK. Esta validação ocorreu antes dos commits documentais posteriores desta PR; a revisão final do HEAD atual ainda depende de CI aprovado. A medição numérica de cobertura mais recente publicada permanece a execução `46458774542`, com 544 testes em 81 suítes.

Este spec orienta futuras interações com ferramentas de IA como Codex, GitHub Copilot, ChatGPT ou agentes similares. Use-o como fonte primária antes de propor código, refatorações, testes, automações ou mudanças de produto.

## 1. Contexto do Produto

O Gastômetro é um aplicativo mobile para organizar listas de compras de supermercado.

Objetivo principal:

- permitir criar, editar, remover, marcar e compartilhar itens de uma lista de compras;
- calcular automaticamente o total da lista;
- funcionar sem login e com persistência local no dispositivo;
- facilitar comparações de preço por unidade usando a calculadora de mercado.

Público esperado:

- pessoas que fazem compras no supermercado e precisam de uma lista simples, rápida e offline;
- usuários brasileiros, com moeda BRL e formatos pt-BR.

## 2. Funcionalidades Existentes

- Gerenciamento de múltiplas listas de compras com seleção de lista ativa.
- Criação, renomeação e remoção de listas.
- Adição, edição e remoção de produtos.
- Remoção total da lista.
- Marcação de produtos como coletados.
- Itens coletados no final da lista, com seções visuais claras entre coletados e não coletados.
- Total geral calculado por `quantidade * preço`.
- Total dos itens coletados exibido ao lado do total geral.
- Ordenação alfabética dos produtos.
- Compartilhamento da lista via WhatsApp.
- Importação de lista copiada do WhatsApp quando o texto segue o formato do app.
- Persistência local com AsyncStorage.
- Calculadora de preço por unidade.
- Suporte a números com vírgula ou ponto como separador decimal.
- Salvamento de itens com preço ou quantidade zerada quando normalizados pelas regras atuais.
- Bloqueio de valores negativos nos fluxos manuais (formulário e calculadora).
- Bloqueio de itens duplicados na criação manual de item.
- Identificação de itens duplicados com união automática ao colar na lista ativa.
- CRUD de lembretes locais por lista, com persistência dedicada offline-first.
- Central de lembretes com filtros por status (ativos, desativados e vencidos).
- Integração com notificações locais no Expo quando a plataforma suporta permissão/agendamento; ao tocar na notificação, o app seleciona a lista relacionada e volta para a tela principal.
- Fallback in-app para lembretes pendentes quando não há permissão de notificação.
- Service Worker na web com cache versionado para funcionamento offline após primeira visita online bem-sucedida.
- CRUD offline-first de contas a pagar, com totais pendentes/pagos e destaque de vencidas.
- Suíte E2E web com Playwright para validar rotas diretas, atualização de rotas profundas, navegação/histórico e fallback SPA do GitHub Pages; execução automatizada no CI.
- Fluxo E2E funcional da comparação de preços com cadastro de lugares e item, identificação de empates e persistência após recarregar a aplicação; funcionalidade validada manualmente em Android e Web.
- Comparação offline-first de preços entre lugares, por item e por cesta completa, com persistência independente.
- Sincronização idempotente de lembretes, preservando notificações nativas válidas e ignorando alterações em produtos e nomes de listas.
- Validação e migração versionada dos stores locais, com preservação de cópia anterior antes de reparos e aviso recuperável para o usuário.
- Backup local versionado com exportação JSON, restauração por substituição ou mesclagem e resolução explícita de conflitos.
- Controles principais com semântica acessível, rótulos contextuais, foco visível na web e verificação automatizada de contraste WCAG AA.

## 3. Roadmap e status das mini-specs

O arquivo [`docs/specs/README.md`](specs/README.md) é a fonte de verdade para status, contagens e prioridade das mini-specs. Não replique essas listas em outros documentos.

Consulte o índice oficial para verificar o status e a prioridade atuais. Uma mini-spec só deve ser considerada concluída após implementação, validação e atualização do status no índice.

Antes de implementar uma nova funcionalidade, consulte o índice e a mini-spec correspondente. Se não houver especificação, proponha uma pequena especificação contendo comportamento esperado, telas afetadas, persistência e critérios de aceite.

## 4. Stack Real do Projeto

Use esta seção como verdade atual do repositório.

- Node 24 conforme `.nvmrc` (npm 11).
- Expo SDK 58 (`expo ~58.1.3`).
- React Native `0.88.2`.
- React `19.3.0`.
- TypeScript `~6.0.3` com `strict: true`.
- React Hook Form para gerenciamento de formulários.
- Expo Router `~58.0.31` com rotas em `src/app`.
- NativeWind/Tailwind para estilos.
- Zustand para estado global.
- AsyncStorage para persistência local.
- Expo/React Native APIs para clipboard, linking, imagens, fontes, splash e UI.
- Biome configurado parcialmente em `biome.json`.
- Dependabot semanal para dependências npm e GitHub Actions.
- Foco de plataforma: Android.
- Plataforma suportada: Android (principal) e web estática compatível com GitHub Pages.
- Baseline atual de compatibilidade Android: API 29+ (Android 10).

Não assumir Prisma, PostgreSQL ou Zod sem antes adicionar essas dependências e justificar a mudança. O arquivo antigo do Copilot citava tecnologias que não aparecem na stack atual.

## 5. Estrutura de Pastas

- `src/app`: telas e rotas do Expo Router.
- `src/components`: componentes reutilizáveis de UI.
- `src/constants`: textos, rotas, mensagens e valores constantes.
- `src/hooks`: hooks compartilhados.
- `src/interfaces`: tipos e contratos TypeScript.
- `src/services`: orquestração de casos de uso e integrações com APIs nativas.
- `src/stores`: estado global Zustand e helpers de manipulação da lista.
- `src/styles`: CSS global do NativeWind.
- `src/utils`: funções puras de domínio, formatação, conversão, ordenação e matemática.
- `assets`: imagens e ícones do app.
- `scripts`: scripts de build, release, limpeza e automações.
- `.github`: workflows, Dependabot, assets e instruções para Copilot.

## 6. Domínio Principal

### Produto da Lista

```ts
interface ProductProps {
    id: string
    quantity: string
    item: string
    price: string
    collected: boolean
}
```

Regras de produto:

- `item` é normalizado para title case por `ProductService`.
- `quantity` e `price` são armazenados como string, mas convertidos para número nas operações matemáticas.
- `ParseToFloat` deve aceitar formatos com vírgula e ponto.
- `SetCurrency` deve formatar valores em `pt-BR` e `BRL`.
- produto coletado aparece riscado e em cinza.
- tocar no checkbox alterna `collected`.
- tocar no texto do item abre a edição.
- exclusão usa alerta de confirmação.
- o app permanece offline-first por tempo indeterminado.
- todos os comportamentos existentes devem ser preservados, exceto quando uma feature aprovada alterar explicitamente esse comportamento.

### Conta a Pagar

```ts
interface BillProps {
  id: string
  title: string
  amount: string
  dueDate?: string
  paid: boolean
}
```

Regras: contas são persistidas separadamente em `gastometro-bills`; valor aceita zero e não aceita negativos; vencimento é opcional e deve ser uma data ISO válida; contas não pagas com vencimento anterior ao dia atual são destacadas como vencidas.

### Comparação de preços

Os lugares e itens comparados usam contratos próprios (`PriceComparisonPlaceProps` e `PriceComparisonEntryProps`) e persistência dedicada (`gastometro-price-comparisons`). O parser aceita moeda pt-BR e decimal, e o store rejeita preços inválidos/negativos, referências a lugares inexistentes e atualizações para IDs desconhecidos. A comparação individual destaca visualmente a menor e a maior oferta, identificando todos os lugares empatados em cada extremo; diferença absoluta e percentual só são calculadas quando existem ao menos duas ofertas válidas, com percentual relativo à maior oferta. A ordenação das ofertas é independente da ordenação da cesta. A cesta só calcula total para lugares que tenham preço válido em todos os itens; ausência de preço nunca é interpretada como zero.

### Lembrete Local

```ts
interface ReminderProps {
  id: string
  title: string
  datetimeISO: string // ISO 8601 format para armazenamento e comparação
  enabled: boolean
  listId: string // referência à lista relacionada
  itemId?: string // referência opcional ao item (para contexto)
  notificationId?: string // ID retornado pelo serviço de notificação nativo
  createdAt: string
  updatedAt: string
}
```

Regras de lembretes:

- lembretes são específicos de uma lista e persistidos separadamente (chave `gastometro-reminders`).
- lembretes podem ser agendados para notificação nativa via `NotificationService` quando a plataforma suporta.
- ao tocar uma notificação, o app navega para a lista relacionada e volta para a home.
- se não há permissão de notificação, o app exibe fallback in-app na tela de lembretes.
- lembretes com `enabled: false` são filtrados em exibição normal, mas inclusos em relatório de desativados.
- ao remover uma lista, todos os lembretes associados são removidos em cascata.
- lembretes órfãos (com `listId` que não existe) são limpos no bootstrap do app.

## 7. Arquitetura e Fluxo de Dados

Estado:

- `useCartStore` é o store global.
- Persistência usa `persist` do Zustand com `AsyncStorage`.
- A chave de storage atual é `gastometro`.
- `useReminderStore` mantém lembretes com persistência dedicada (`gastometro-reminders`).
- O bootstrap de lembretes depende da hidratação, dos campos relevantes dos lembretes e dos IDs das listas; mudanças em produtos não disparam sincronização.
- `useBillStore` mantém contas a pagar em persistência isolada (`gastometro-bills`), sem compartilhar modelo ou estado com produtos.
- `usePriceComparisonStore` mantém lugares e preços em persistência isolada (`gastometro-price-comparisons`), sem alterar listas, lembretes ou contas.
- `CartStore` e `ReminderStore` usam schemas de persistência versão 3 e validam os dados antes de disponibilizá-los; migrações explícitas normalizam dados legados.
- Quando há reparos, os stores preservam o conteúdo bruto nas chaves `gastometro-recovery-cart` e `gastometro-recovery-reminders` antes de gravar o estado normalizado. Escritas e remoções nas chaves principais ficam bloqueadas até a conclusão da cópia, com operações concorrentes enfileiradas.
- Estruturas irrecuperáveis e versões futuras não são sobrescritas silenciosamente; a interface informa a ocorrência. A limpeza de lembretes órfãos depende da hidratação dos stores, da cópia de recuperação e do cancelamento confirmado das notificações.
- `BackupService` gera e valida envelopes JSON versionados, verifica o limite em bytes UTF-8, remove IDs de notificações importados, valida referências de listas e produtos dos lembretes e referências de locais nas comparações, compara dados locais com backups e valida novamente a integridade após a resolução de conflitos.
- `BackupRestoreService` preserva os valores brutos anteriores e grava os quatro stores (carrinho, lembretes, contas e comparação de preços) antes de atualizar o estado em memória; falhas acionam rollback das quatro chaves e dos quatro estados Zustand.
- A exportação e a importação aplicam o mesmo limite máximo de 10 MB em bytes UTF-8. A restauração é serializada para impedir operações simultâneas e só inicia a reconciliação de notificações após a persistência dos dados.
- Na web, o navegador controla o download; no Android, o arquivo temporário é criado no cache e encaminhado ao compartilhamento do sistema. O compartilhamento não garante que uma cópia permanente tenha sido salva.
- O JSON não é criptografado nem protegido por senha e pode conter nomes de listas, produtos e lembretes. O usuário deve escolher um destino confiável. As cópias de recuperação em AsyncStorage ajudam no rollback local, mas não substituem um backup externo e podem ser removidas junto com os dados do aplicativo.

Manipulação da lista:

- telas e componentes chamam a API do store (`add`, `edit`, `remove`, `replace`, `get`, `clear`);
- o store delega operações puras para `src/stores/helpers/CartInMemory.ts`;
- serviços como `ProductService`, `AlertService`, `ShareService` e `ClipboardService` concentram regras de criação, alertas, compartilhamento e integrações.
- lembretes são orquestrados por `ReminderOrchestrator` e usam `NotificationService` quando há permissão/plataforma suportada; a resposta da notificação seleciona a lista relacionada e retorna para a home.

UI:

- telas devem usar `Screen` ou `KeyboardScreen` para manter fundo e comportamento de teclado consistentes;
- `Header` decide botões conforme a rota atual;
- `CustomInput` concentra a integração padrão com `react-hook-form` para campos textuais reutilizáveis;
- `CustomButton`, `CustomInput`, `Card`, `TextWhite`, `Divider`, `Row`, `TouchableIcons` e `ListSectionHeader` devem ser preferidos antes de criar novos componentes.

## 8. Diretrizes de Código

Ao trabalhar neste projeto, a IA deve:

- manter TypeScript estrito;
- evitar `any`;
- criar e manter interfaces TypeScript em `src/interfaces/`;
- usar alias `@/` para imports internos;
- manter funções pequenas e com responsabilidade clara;
- manter componentes pequenos, com responsabilidade única e composição por partes menores;
- manter funções e regras desacopladas de componentes sempre que possível;
- preservar as regras pt-BR de moeda, texto e números;
- escrever entradas do `docs/CHANGELOG.md` em pt-BR, incluindo acentuação e caracteres especiais;
- escrever mini-specs em pt-BR, incluindo acentuação e caracteres especiais;
- preferir funções puras em `src/utils` ou `src/stores/helpers` para regras testáveis;
- preferir orquestração em `src/services` e utilitários em `src/utils` em vez de lógica dentro da camada de UI;
- centralizar textos reutilizáveis em `src/constants`;
- evitar alterar formato de dados persistidos sem plano de migração;
- evitar mudar a chave do AsyncStorage sem necessidade explícita;
- não introduzir biblioteca nova sem justificar o ganho e verificar compatibilidade com Expo;
- manter escopo pequeno por alteração.

## 9. Diretrizes de Design e UX

Diretrizes encontradas no app:

- app mobile em orientação portrait.
- tema escuro com base em `bg-slate-900`.
- famílias tipográficas do sistema configuradas no Tailwind (`heading`, `subtitle`, `body`, `bold`) para reduzir peso de build.
- botões principais usam estados visuais:
  - sucesso: `bg-lime-400`;
  - falha: `bg-red-600`;
  - neutro: `bg-zinc-400`.
- textos primários usam `TextWhite`.
- telas com entrada de dados devem lidar com teclado via `KeyboardScreen`, `KeyboardAvoidingView` e foco entre inputs.
- confirmações e erros devem usar `CustomAlert` via `AlertService`, quando possível.

Ao criar UI nova:

- priorizar legibilidade em telas pequenas;
- não usar landing page ou explicações longas dentro do app;
- manter controles simples e orientados a tarefa;
- respeitar acessibilidade básica de toque e contraste;
- evitar quebrar o fluxo rápido de compra.
- manter o tema escuro como identidade fixa do app.
- limitar a largura visual do nome do item a aproximadamente três quartos da largura horizontal da tela do dispositivo.

## 10. Validações e Regras de Entrada

Regras decididas:

- item vazio bloqueia salvamento.
- quantidade vazia deve ser aceita e tratada como `0`.
- preço vazio deve ser aceito e tratado como `0.00`.
- valores negativos não devem ser aceitos em quantidade nem preço.
- itens duplicados devem ser bloqueados no modo de criação de item pela comparação de nome normalizado.
- itens duplicados devem ser permitidos no modo de colar/importar lista.
- `ParseToFloat` remove caracteres não numéricos relevantes e interpreta vírgula como decimal.
- divisão por zero retorna `0`.

Pendências de implementação:

- definir estratégia para tratar valores negativos vindos de importação de lista antiga, sem quebrar retrocompatibilidade.

## 11. Compartilhamento e Importação

Formato de compartilhamento:

- título e subtítulo vêm de `src/constants/whatsapp.ts`;
- produtos são serializados no formato `|| {quantidade}x {item} | {preço} | {subtotal}`;
- total final e incluído no fim da mensagem.

Importação:

- só deve tentar importar se o clipboard começar com o título esperado do WhatsApp;
- `ConvertToProductsList` extrai os produtos entre separadores `--`;
- itens importados recebem novo `id`;
- itens importados entram com `collected: false`;
- a UI pergunta se deve adicionar na lista ativa ou criar uma nova lista.
- itens duplicados são permitidos na importação.
- ao escolher colar na lista ativa, deve haver comparação de duplicados por nome + preço normalizados antes de unir as listas.
- linhas malformadas ou com valores negativos devem ser ignoradas na importação.

Qualquer mudança nesse formato deve manter retrocompatibilidade com listas já compartilhadas.

## 12. Build, Qualidade e Verificação

Comandos existentes:

```bash
npm run start
npm run web
npm run android
npm run ios
npm run prebuild
npm run build:android
npm run build:local
npm run build:local:eas
npm run test
npm run test:watch
npm run test:coverage
npm run test:coverage:csv
npm run check:ts
npm run check:biome
npm run check:expo
npm run check:docs
npm run deps:audit
npm run verify:version-bump
npm run new-version
```

Diretrizes atuais de build Android para reduzir artefato:

- build local e preview devem priorizar arquitetura `arm64-v8a`;
- build de produção Android deve gerar AAB (`app-bundle`);
- manter compatibilidade web dos fluxos principais após ajustes de build.

Configuração de build web para GitHub Pages:

- A build web usa variável de ambiente `EXPO_PUBLIC_ROUTER_BASE=/gastometro` para roteamento correto no subdiretório do GitHub Pages.
- O workflow `.github/workflows/deploy-web.yml` configura automaticamente essa variável e faz deploy via GitHub Actions.
- Deploy local com `npm run web:build` pode incluir a variável para testar a mesma configuração de produção.

Antes de finalizar mudanças, a IA deve tentar uma verificação proporcional ao escopo:

- para regras puras: adicionar ou atualizar testes unitários quando a suíte existir;
- para store/estado: testar operações do Zustand e helpers de lista;
- para componentes: testar renderização e interações principais;
- para integração: testar fluxos completos entre tela, store e serviços;
- para contrato/formato: testar compartilhamento e importação do WhatsApp, preservando retrocompatibilidade;
- para UI: rodar o app quando possível e verificar tela afetada;
- para dependências: rodar `npm run check:expo` e `npm run deps:audit`;
- para TypeScript: usar verificação de tipos quando houver script ou comando apropriado no projeto.

Estratégia de testes escolhida:

- testes unitários;
- testes de store/estado;
- testes de componentes;
- testes de integração;
- testes de contrato/formato.

Observação: o projeto possui suíte automatizada com Jest, jest-expo e Testing Library (`npm run test`), gate de cobertura global de 80% nas quatro métricas e testes unitários, de estado, componentes, integração, contratos e fluxos de tela. A Spec 05 registra a auditoria, os cenários adicionados e as evidências de conclusão. As suítes especializadas de acessibilidade e E2E web complementam os testes funcionais.

## 13. Política de Dependências

Diretrizes do README:

- usar Node 24 e npm 11;
- atualizar stack Expo em conjunto (`expo`, `expo-*`, `react`, `react-native`, `expo-router`);
- atualizar demais bibliotecas em PRs pequenos;
- usar Dependabot semanal;
- rodar `npm run check:expo` e `npm run deps:audit` antes de publicar alterações de dependência.

## 14. Versionamento e Release

Regras de versionamento:

- fix ou atualização de stack: incrementar `patch`;
- nova feature: incrementar `minor`;
- mudança que possa quebrar comportamento, dados persistidos, importação/exportação ou compatibilidade: incrementar `major`.

Fluxo de criação de versão (script oficial):

- interativo: `npm run new-version`;
- não-interativo: `npm run new-version -- <tipo|versão> "<texto do changelog>" [n|no|no-commit]`;
- primeiro argumento: `1` (patch), `2` (minor), `3` (major) ou versão exata no formato `X.Y.Z`, sem zeros à esquerda (ex.: `2.1.0`). A opção `4` continua abrindo o prompt de versão manual.
- quando o terceiro argumento for `n`, `no` ou `no-commit`, o fluxo atualiza arquivos de versão/changelog sem criar commit/push automático.
- o script carrega o seletor de versão antes do stash WIP, para que mudanças locais no seletor sejam usadas na mesma execução.
- branch de release: criar branch nova para versionamento **somente se** o fluxo iniciar na `main` (ex.: `chore/new-version-YYYY-MM-DD`).
- se já estiver em branch de trabalho/release, reaproveitar a branch atual e não criar outra.

Estratégia atual de release/build Android: artefatos locais em APK arm64 e produção em AAB.

## 15. Como a IA Deve Trabalhar Neste Projeto

Antes de codar:

1. ler este `docs/SPEC.md`;
2. verificar os arquivos diretamente envolvidos;
3. confirmar se a solicitação muda produto, persistência, UI ou dependências;
4. propor uma mini-spec quando o pedido estiver ambíguo ou afetar comportamento de usuário.

Durante a implementação:

- seguir os padrões existentes de pasta, nomes e componentes;
- manter alterações pequenas e rastreáveis;
- não refatorar código não relacionado;
- proteger dados persistidos;
- preservar comportamento existente por padrão;
- pedir confirmação quando uma mudança alterar comportamento de usuário, formato de dados, formato de compartilhamento ou compatibilidade;
- atualizar este spec quando uma decisão nova for tomada;
- atualizar README somente quando a informação for útil para usuários ou contribuidores.

Ao finalizar:

- descrever arquivos alterados;
- informar verificações executadas;
- declarar riscos ou pendências;
- apontar decisões que ainda precisam de confirmação humana.

## 16. Template de Mini-Spec para Novas Features

As mini-specs do projeto ficam em `docs/specs/` e são separadas por status. Novas mini-specs devem nascer em `docs/specs/planned/`, migrar para `docs/specs/active/` quando entrarem em execução e ir para `docs/specs/done/` quando virarem referência estável. Elas devem ser escritas em pt-BR, incluindo acentuação e caracteres especiais.

Convenção obrigatória de mini-spec:

- nome de arquivo com prefixo numérico sequencial de criação: `NN-nome-da-feature.md`;
- campo `Número: NN` logo após o título;
- campo `Status:` mantido e atualizado conforme o estágio (`planejado`, `ativa`, `implementado`, `concluída`).

Copie e preencha o modelo abaixo antes de implementar funcionalidades maiores que ainda não tenham documento próprio:

```md
# Mini-spec: <nome>

Número: <NN>
Status: planejado

Problema:
- <qual problema do usuário resolve?>

Comportamento esperado:
- <o que deve acontecer?>

Telas afetadas:
- <rotas/componentes>

Dados e persistência:
- <campos novos, migração, compatibilidade>

Regras de validação:
- <entradas válidas/inválidas>

Critérios de aceite:
- <lista objetiva para validar>

Fora de escopo:
- <o que não será feito agora>
```

## 17. Decisões Registradas

- Múltiplas listas foram implementadas com seleção de lista ativa e migração do estado legado.
- Quantidade vazia deve ser aceita e tratada como `0`.
- Preço vazio deve ser aceito e tratado como `0.00`.
- Valores negativos não devem ser aceitos.
- Nome de item deve ocupar no máximo aproximadamente três quartos da largura horizontal da tela.
- Duplicados devem ser bloqueados na criação manual e permitidos na importação/colagem.
- A mini-spec 06 foi implementada com união automática de duplicados importados no fluxo de colagem.
- Total de itens coletados deve aparecer ao lado do total geral.
- Formato atual de compartilhamento/importação via WhatsApp deve continuar retrocompatível.
- O app permanece offline-first por tempo indeterminado.
- Estratégia de testes: unitários, store/estado, componentes, integração e contrato/formato.
- Todas as funcionalidades planejadas devem ser implementadas futuramente.
- Tema escuro deve ser mantido como identidade fixa.
- Versionamento segue patch para fix/stack, minor para feature e major para mudança potencialmente quebrável.
- Foco continua Android, com suporte web estático disponível via GitHub Pages e limitações documentadas.
- Baseline de Android suportado definida em API 29+, com foco em artefatos menores para Android moderno.
- Todos os comportamentos devem ser preservados, exceto quando a feature aprovada os alterar com confirmação do usuário.

## 13. Acessibilidade e usabilidade assistiva

A mini-spec 21 foi concluída após a confirmação da validação manual com TalkBack no Android e leitor de tela no navegador em 29/11/2026. A implementação automatizada inclui uma suíte Jest dedicada em `tests/accessibility/`, separada dos testes unitários funcionais; auditoria axe-core WCAG 2.0/2.1 A e AA nas rotas web principais; cenários E2E de Tab/Shift+Tab, foco visível, alvos de ícone e checkbox de 44 × 44 px e zoom de 200%; e verificação de contraste com combinações explícitas no script `scripts/check-accessibility-contrast.cjs`. Consulte `docs/ACCESSIBILITY.md` para comandos, cobertura e checklist manual. Os testes automatizados não substituem a validação com tecnologias assistivas reais.
