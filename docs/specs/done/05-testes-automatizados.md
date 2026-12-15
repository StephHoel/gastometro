# Mini-spec: Suíte de testes automatizados

Número: 05
Status: concluída em 2026-11-30

## Problema inicial

O projeto não possuía uma estratégia automatizada de testes, embora a especificação principal previsse testes unitários, de estado, componentes, integração e contrato/formato.

## Problema atual

A suíte está configurada com Jest, jest-expo e Testing Library, possui cobertura global mínima de 80% e já protege regras de domínio, stores, serviços, componentes, telas e contratos. A evolução recente do produto ampliou significativamente os fluxos críticos, especialmente lembretes, contas, comparação de preços, migração, backup e acessibilidade.

O objetivo desta implementação é auditar a proteção existente, preencher lacunas reais e documentar evidências. A cobertura percentual, isoladamente, não será tratada como prova de qualidade.

## Objetivo

Manter uma suíte automatizada confiável, determinística e executável localmente sem emulador, capaz de detectar regressões nas regras de negócio e nos principais fluxos de usuário do Gastômetro.

## Auditoria inicial da implementação (2026-11-30)

Inventário realizado sobre a árvore de `main` usada como base desta PR:

- 140 arquivos TypeScript/TSX em `src/`.
- 79 arquivos de teste distribuídos entre acessibilidade (11), app (4), componentes (21), constantes (1), enums (1), hooks (2), serviços (21), stores (9) e utils (9).
- Configuração Jest já possui `jest-expo`, setup global, mapeamento de aliases e gate de 80% para statements, branches, functions e lines.
- O setup limpa chamadas de mocks antes de cada teste e limpa AsyncStorage depois de cada teste.
- As rotas de criação e edição de produto apareciam em um teste de renderização superficial dentro de `form-calculator-layout.test.tsx`; não havia arquivo de teste dedicado em `tests/app/` para essas rotas.
- Esta PR acrescenta testes de integração das rotas com o formulário real, cobrindo criação, normalização, edição por parâmetro e ID inexistente.
- A primeira execução de cobertura nesta PR identificou o `ReminderStore` abaixo de 80% em statements (72,94%), branches (51,61%) e linhas (71,23%), apesar do gate global aprovado. Foram adicionados cenários para migração, recuperação, mesclagem válida, dados inválidos e falha ao preservar a cópia.
- A auditoria de isolamento encontrou spies criados em testes de `ShareService`, `useInitAlert` e `BackupRestoreService` sem restauração ao final de cada caso. Foram adicionados hooks locais de `jest.restoreAllMocks()` sem alterar os spies intencionais de longa duração em Clipboard e Service Worker.
- A pasta de relatórios possui 15 CSVs versionados, sendo o mais recente `2026-06-24_16-33.csv`. A execução CI de 27/11/2026 tem percentuais registrados na documentação, mas não há CSV dessa execução versionado no diretório. A ausência foi explicitada em `docs/coverages/README.md`.

A auditoria de inventário e cobertura foi concluída. A execução identificada abaixo confirmou o gate global e permitiu priorizar lacunas específicas por risco funcional.

## Primeira execução da implementação (2026-11-30)

A execução do job `Validar Codigo e Testes` no workflow `46429224814`, commit `6ac016c0502ba584863a727a781e414328ec30b7`, aprovou 522 testes em 79 suítes.

| Métrica | Resultado | Gate |
|---|---:|---:|
| Statements | 92,50% | 80% |
| Branches | 85,94% | 80% |
| Functions | 91,38% | 80% |
| Lines | 94,34% | 80% |

Resultados de módulos priorizados:

- `ReminderStore.ts`: 98,82% statements, 87,09% branches, 100% functions e 100% lines.
- `CustomAlert.tsx`: 71,15% statements, 56,25% branches, 79,16% functions e 75,26% lines. Os caminhos restantes concentram-se em interações específicas de teclado e foco; os testes assistivos da Spec 21 continuam cobrindo os contratos de teclado e acessibilidade. O gate definido para esta mini-spec permanece global, não por arquivo.

Implementações realizadas:

- Testes de integração das rotas de criação e edição de produtos com o formulário real, incluindo normalização, persistência e ID inexistente.
- Testes funcionais da calculadora, cobrindo cálculo decimal pt-BR, campos obrigatórios, negativos e limpeza.
- Testes de migração, recuperação, mesclagem e falhas de preservação do ReminderStore.
- Ampliação dos testes do CustomAlert para confirmação, cancelamento, fechamento imperativo, foco e eventos globais de teclado na web.
- Restauração de spies nos testes de ShareService, useInitAlert e BackupRestoreService.
- Aumento do timeout do cenário assistivo de diálogos que apresentou flutuação na execução CI, sem alterar a asserção funcional.
- Inclusão de validação Biome no workflow de qualidade.

Validações aprovadas no workflow:

- TypeScript.
- Biome.
- Suíte Jest completa: 79 suítes e 522 testes.
- Testes especializados de acessibilidade e contraste WCAG AA.
- Expo Doctor.
- Consistência documental.
- Verificação obrigatória de versão.
- CodeQL.

A suíte E2E web da Spec 14 permanece executada pelo workflow próprio, sem duplicação de cenários nesta mini-spec.

O comando `npm run test:coverage:csv` continua sendo a fonte de geração CSV. O workflow também passa a executar suítes críticas individualmente e a publicar os relatórios CSV como artefato, preservando os arquivos históricos versionados.

## Reauditoria complementar e lacunas remanescentes (2026-11-30)

Uma segunda leitura do relatório CSV identificou rotas de comparação de preços sem cobertura, callbacks de teclado não exercitados em formulários e caminhos adicionais de foco/eventos no `CustomAlert`. Também foi encontrada uma falha no próprio mecanismo de CI: o script de cobertura usava um pipeline POSIX com `tee`, que mascarava o código de saída do Jest.

Complementações realizadas em commits separados:

- Testes de integração para as quatro rotas de comparação de preços, incluindo criação, edição, carregamento por parâmetro e identificador inexistente.
- Testes de submissão por teclado em `Form`, `Form/Reminder`, `FormCart` e `FormMarket`, além da rejeição de preço negativo.
- Testes do contrato das rotas estáticas e dinâmicas em `routes.ts`.
- Testes do `CustomAlert` para contenção de foco por Tab, comportamento fora da plataforma web e eventos globais recebidos fora do diálogo.
- Teste de preservação dos dados brutos no `BackupService`, incluindo o fallback quando as chaves de origem não existem.
- Correção de `scripts/test-coverage-csv.sh`: a saída do Jest passou a ser gravada em arquivo e exibida separadamente, preservando o código de saída real. Agora uma suíte reprovada interrompe o job, mesmo quando a extração do CSV consegue ser concluída.

A execução CI `46444778219`, no commit `156dde2a5c21f48acf96fe2b9829c801dbcee8ef`, confirmou **81 suítes e 540 testes aprovados**. O artefato `cobertura-jest-46444778219` contém o relatório CSV usado nesta medição.

| Métrica | Resultado | Gate |
|---|---:|---:|
| Statements | 94,41% | 80% |
| Branches | 87,96% | 80% |
| Functions | 95,28% | 80% |
| Lines | 96,26% | 80% |

Resultados dos módulos priorizados:

- As quatro rotas de comparação de preços: 100% nas quatro métricas.
- `Form.tsx` e `FormMarket.tsx`: 100% nas quatro métricas.
- `Form/Reminder.tsx`: 100% statements, 95% branches, 100% functions e 100% lines.
- `FormCart.tsx`: 95,12% statements, 86,48% branches, 100% functions e 94,59% lines.
- `routes.ts`: 100% nas quatro métricas.
- `BackupService.ts`: 92,42% statements, 82,53% branches, 100% functions e 96,71% lines.
- `CustomAlert.tsx`: 83,65% statements, 78,75% branches, 91,66% functions e 87,09% lines.

O `CustomAlert` permanece com 1,25 ponto percentual abaixo de 80% em branches. Os caminhos residuais se concentram no foco inicial do `Modal`, na ausência de ações focáveis e em retornos antecipados de eventos. Isso não compromete o critério de aceite, que exige 80% global nas quatro métricas, e não uma meta artificial por arquivo. O módulo permanece protegido por testes de comportamento, foco e teclado.

## Escopo e plano de implementação

### 1. Auditoria da suíte

- [x] Inventariar testes, arquivos runtime e suítes especializadas.
- [x] Cruzar o relatório de cobertura com os módulos e fluxos críticos.
- [x] Identificar branches, funções, componentes e telas sem proteção suficiente.
- [x] Identificar testes frágeis ou sem asserções comportamentais.
- [x] Registrar lacunas priorizadas por risco funcional.

### 2. Infraestrutura e isolamento

- [x] Revisar configuração Jest, setup global e mocks de APIs nativas.
- [x] Verificar isolamento de AsyncStorage, stores, timers, módulos e mocks entre casos.
- [x] Validar execução individual das suítes críticas e execução completa.
- [x] Corrigir vazamentos de spies identificados na auditoria.

### 3. Componentes reutilizáveis

- [x] Revisar cobertura de renderização, validação, callbacks e interações.
- [x] Ampliar cenários do alerta customizado e dos formulários relevantes.
- [x] Preservar a suíte assistiva especializada da Spec 21 sem duplicar sua responsabilidade.

### 4. Telas e fluxos de usuário

- [x] Auditar as rotas existentes e identificar lacunas funcionais.
- [x] Cobrir criação/edição de produtos e calculadora.
- [x] Preservar e revisar as suítes existentes de listas, lembretes, contas, comparação de preços e backup/restauração.
- [x] Validar efeitos observáveis, navegação e atualização de estado.

### 5. Integração e regressão

- [x] Verificar interações entre telas, serviços, stores e persistência.
- [x] Cobrir migração, recuperação, mesclagem e falhas de preservação de lembretes.
- [x] Preservar os cenários de importação/compartilhamento e backup/restauração já existentes.
- [x] Não duplicar E2E web da Spec 14 nem testes especializados da Spec 21.

### 6. Validação de qualidade

- [x] Executar suíte completa e cobertura.
- [x] Preservar o gate global mínimo de 80% nas quatro métricas.
- [x] Avaliar branches e funções descobertos pelo risco funcional.
- [x] Executar TypeScript, Biome, Expo e verificações documentais.
- [x] Gerar CSV e publicar o relatório como artefato de CI, sem sobrescrever arquivos históricos.

### 7. Documentação e encerramento

- [x] Atualizar este documento com inventário, lacunas resolvidas e limitações.
- [x] Atualizar `docs/coverages/README.md` com resultados e execução identificável.
- [x] Atualizar links e índice da documentação.
- [x] Mover para `done/` após comprovação dos critérios de aceite.

## Comportamento esperado

- Deve existir comando npm para executar testes.
- Testes devem rodar localmente sem emulador.
- Deve existir comando de cobertura com gate global de 80% nas quatro métricas.
- Deve existir comando para exportar cobertura em CSV para `docs/coverages/`.
- Testes devem isolar AsyncStorage, Clipboard, Linking, notificações e outras APIs nativas utilizadas.
- Testes devem validar resultados e efeitos observáveis, não apenas execução de linhas.
- Execuções individuais e completas devem ser determinísticas e independentes da ordem.

## Regras de validação

- Testar funções matemáticas, conversões e formatação monetária.
- Testar normalização, ordenação e helpers de produto/lista.
- Testar compartilhamento e importação do WhatsApp, inclusive entradas malformadas e negativas.
- Testar bloqueio de duplicados e valores negativos nos fluxos manuais.
- Testar persistência, hidratação, migração e recuperação dos dados locais.
- Testar operações de lembretes e idempotência da sincronização.
- Testar contas a pagar e comparação de preços.
- Testar exportação, validação, migração, substituição, mesclagem, conflitos e rollback de backup.
- Testar os principais estados e interações das telas e componentes existentes.

## Critérios de aceite

- [x] Scripts de teste e cobertura do `package.json` preservados.
- [x] Execução completa em Node/Jest sem emulador; execução isolada das suítes críticas validada no CI.
- [x] Mocks de APIs nativas revisados e isolados.
- [x] Testes determinísticos, executáveis individualmente e em conjunto.
- [x] Fluxos críticos atuais protegidos por testes comportamentais.
- [x] Testes de componentes e telas ampliados com base na auditoria.
- [x] Gate global de 80% preservado nas quatro métricas.
- [x] Suítes E2E web e de acessibilidade especializadas preservadas, sem duplicação indevida.
- [x] README e documentação de cobertura coerentes com evidências atuais.
- [x] TypeScript, Biome, Expo e verificações documentais aprovados.
- [x] Resultados finais registrados com identificação da execução e commit.

## Fora de escopo

- E2E com emulador Android/iOS.
- Regressão visual automatizada.
- Alterar regras de negócio sem necessidade comprovada por defeito identificado.
- Aumentar o gate global de cobertura acima de 80% sem aprovação explícita.
- Duplicar os escopos especializados das Specs 14 e 21.

## Observações para IA

- Avaliar Jest, jest-expo e @testing-library/react-native antes de adicionar dependências.
- Verificar compatibilidade com Expo SDK 58.
- Se adicionar dependências, seguir política de versionamento e validar lockfile.
- Priorizar lacunas reais de risco funcional, não percentuais isolados.
- Não declarar etapas concluídas sem executar as validações correspondentes.
- Commits devem seguir Conventional Commits com mensagens em pt-BR.

## Encerramento da mini-spec (2026-11-30)

A ampliação complementar de cobertura foi concluída na execução do workflow `46458774542`, no commit `23362a6c18927ad08e3d26ff2ee729443759caa3`. O job `Validar Codigo e Testes` aprovou **544 testes em 81 suítes**.

| Métrica | Resultado final | Gate |
|---|---:|---:|
| Statements | 94,61% | 80% |
| Branches | 88,08% | 80% |
| Functions | 95,28% | 80% |
| Lines | 96,48% | 80% |

Em relação à execução anterior de 540 testes, houve aumento de 0,20 ponto percentual em statements, 0,12 em branches e 0,22 em linhas. A cobertura de funções foi mantida.

Testes complementares incluídos:
- `useReminderPendingAlerts`: descarte de lembrete removido enquanto aguardava na fila, fallback quando a lista vinculada não existe e exclusão de lembrete vencido desativado.
- `PersistenceStorage`: captura e consumo único do valor original e recuperação de escrita pendente após falha temporária.

O workflow também aprovou TypeScript, Biome, execução isolada das suítes críticas, acessibilidade/contraste WCAG AA, Expo Doctor, consistência documental, verificação de versão, E2E web SPA e CodeQL. O relatório CSV foi publicado no artefato `cobertura-jest-46458774542`.

A cobertura residual de branches do `CustomAlert.tsx` (78,75%) permanece documentada. Os caminhos não cobertos são específicos de foco inicial do Modal, ausência de ações focáveis e retornos antecipados. O critério de aceite é a cobertura global mínima de 80% nas quatro métricas, cumprido nesta execução; não foi estabelecida meta por arquivo.

**Status: concluída.** Todos os critérios de aceite da mini-spec foram atendidos. A especificação permanece em `docs/specs/done/` como registro do escopo, das decisões e das evidências de validação.
A execução `49560045071`, no commit `d4fadcee18fdc3a38535caede6edaa499b65b860` (15/12/2026), revalidou no estado atual da PR: TypeScript, Biome, Jest completo com exportação CSV, suítes críticas isoladas, acessibilidade/contraste, Expo Doctor, validação documental, verificação de versão, E2E web SPA e CodeQL. Todos esses jobs foram aprovados. O job `Build and Release` ainda estava em execução no momento desta atualização; portanto, a geração do APK permanece sem confirmação nesta evidência. O build Android é complementar e não constitui critério de aceite da Spec 05.
