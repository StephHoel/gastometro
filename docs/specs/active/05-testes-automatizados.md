# Mini-spec: Suíte de testes automatizados

Número: 05
Status: ativa (implementação integral em andamento)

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
- 76 arquivos de teste distribuídos entre acessibilidade (11), app (2), componentes (21), constantes (1), enums (1), hooks (2), serviços (21), stores (8) e utils (9).
- Configuração Jest já possui `jest-expo`, setup global, mapeamento de aliases e gate de 80% para statements, branches, functions e lines.
- O setup limpa chamadas de mocks antes de cada teste e limpa AsyncStorage depois de cada teste.
- As rotas de criação e edição de produto apareciam em um teste de renderização superficial dentro de `form-calculator-layout.test.tsx`; não havia arquivo de teste dedicado em `tests/app/` para essas rotas.
- Esta PR acrescenta testes de integração das rotas com o formulário real, cobrindo criação, normalização, edição por parâmetro e ID inexistente.
- A primeira execução de cobertura nesta PR identificou o `ReminderStore` abaixo de 80% em statements (72,94%), branches (51,61%) e linhas (71,23%), apesar do gate global aprovado. Foram adicionados cenários para migração, recuperação, mesclagem válida, dados inválidos e falha ao preservar a cópia.
- A auditoria de isolamento encontrou spies criados em testes de `ShareService`, `useInitAlert` e `BackupRestoreService` sem restauração ao final de cada caso. Foram adicionados hooks locais de `jest.restoreAllMocks()` sem alterar os spies intencionais de longa duração em Clipboard e Service Worker.
- A pasta de relatórios possui 15 CSVs versionados, sendo o mais recente `2026-06-24_16-33.csv`. A execução CI de 27/11/2026 tem percentuais registrados na documentação, mas não há CSV dessa execução versionado no diretório. A ausência foi explicitada em `docs/coverages/README.md`.

A auditoria de inventário está concluída. A análise detalhada de linhas/branches descobertos depende de uma execução de cobertura nesta branch e permanece pendente; não se deve inferir lacunas de cobertura apenas pela contagem de arquivos.

## Escopo e plano de implementação

### 1. Auditoria da suíte

- Inventariar testes, arquivos runtime e suítes especializadas.
- Cruzar o relatório de cobertura atual com os módulos e fluxos críticos.
- Identificar branches, funções, componentes e telas sem proteção suficiente.
- Identificar testes duplicados, frágeis, excessivamente acoplados ou sem asserções comportamentais.
- Registrar lacunas priorizadas por risco funcional, sem criar testes apenas para elevar percentuais.

### 2. Infraestrutura e isolamento

- Revisar configuração Jest, setup global e mocks de APIs nativas.
- Verificar isolamento de AsyncStorage, stores, timers, módulos e mocks entre casos.
- Garantir que testes possam ser executados individualmente e em conjunto.
- Corrigir vazamentos de estado, dependências da ordem de execução e mocks incompletos identificados na auditoria.

### 3. Componentes reutilizáveis

- Cobrir renderização, estados vazios/preenchidos, validação, callbacks e interações dos componentes relevantes.
- Priorizar componentes com lacunas comprovadas no relatório, incluindo botões, formulários, cabeçalhos e listas.
- Verificar acessibilidade funcional sem duplicar a suíte especializada da Spec 21.

### 4. Telas e fluxos de usuário

- Auditar as rotas existentes e proteger estados de carregamento, vazio, sucesso, validação e falha.
- Cobrir operações de listas e produtos, calculadora, lembretes, contas a pagar, comparação de preços e backup/restauração.
- Testar efeitos observáveis das ações, navegação e atualização de estado.
- Reutilizar factories e helpers existentes quando apropriado, evitando mocks genéricos que ocultem defeitos.

### 5. Integração e regressão

- Verificar interações entre telas, serviços, stores e persistência.
- Cobrir importação/compartilhamento, sincronização de lembretes, migração/recuperação e backup/restauração.
- Incluir entradas inválidas, dados ausentes/corrompidos, falhas de persistência, concorrência e rollback nos pontos em que esses cenários façam parte do contrato.
- Não duplicar E2E web da Spec 14 nem testes especializados de acessibilidade da Spec 21; manter suas responsabilidades documentadas.

### 6. Validação de qualidade

- Executar suíte completa e cobertura.
- Preservar o gate global mínimo de 80% para statements, branches, functions e lines.
- Avaliar branches e funções descobertos pelo risco e pela relevância funcional.
- Executar verificações TypeScript, Biome, Expo e documentação aplicáveis.
- Gerar CSV de cobertura sem sobrescrever relatórios históricos.

### 7. Documentação e encerramento

- Atualizar este documento com o inventário final, lacunas resolvidas e limitações conhecidas.
- Atualizar `docs/coverages/README.md` com resultados vinculados à execução identificável.
- Atualizar README principal somente onde a descrição atual estiver desatualizada.
- Mover para `done/` apenas quando todos os critérios de aceite estiverem demonstrados.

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

- [ ] Scripts de teste e cobertura do `package.json` preservados.
- [ ] Execução local completa sem emulador.
- [ ] Mocks de APIs nativas revisados e isolados.
- [ ] Testes determinísticos, executáveis individualmente e em conjunto.
- [ ] Fluxos críticos atuais protegidos por testes comportamentais.
- [ ] Testes de componentes e telas ampliados com base na auditoria.
- [ ] Gate global de 80% preservado nas métricas statements, branches, functions e lines.
- [ ] Suítes E2E web e de acessibilidade especializadas preservadas, sem duplicação indevida.
- [ ] README e documentação de cobertura coerentes com evidências atuais.
- [ ] TypeScript, Biome, Expo e verificações documentais aplicáveis aprovados.
- [ ] Resultados finais registrados com identificação da execução e commit.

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
