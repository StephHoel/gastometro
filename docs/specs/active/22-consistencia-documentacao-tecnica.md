# Mini-spec: Consistência e validação da documentação técnica

Número: 22
Status: ativa

## Problema

Há divergências entre a documentação e os arquivos que definem a configuração real do projeto. Exemplos encontrados na `main` analisada:

- `README.md` e `docs/SPEC.md` descrevem Expo 56 e React Native 0.85, enquanto `package.json` declara Expo SDK 58 e React Native 0.88.1.
- O badge de release deve acompanhar `package.json` e `app.config.js`; a versão já está alinhada na implementação desta mini-spec.
- Os badges de quantidade de testes (195) e percentual de cobertura (90.08%) no README não possuem fonte automatizada e podem ficar desatualizados.
- A mini-spec ativa de testes ainda cita compatibilidade com Expo 56 e mantém um resumo de testes de junho de 2026 descrito como o mais recente.

Essas divergências dificultam decisões técnicas, onboarding e diagnóstico de compatibilidade.

## Objetivo

Estabelecer uma fonte de verdade para metadados técnicos e um processo leve para manter README, guia principal, mini-specs e informações de release coerentes com a configuração efetiva do repositório.

## Comportamento esperado

- A documentação da stack deve refletir as dependências e versões efetivamente configuradas.
- A versão do app exibida no README deve corresponder à versão de release definida pelo projeto.
- Informações voláteis, como quantidade de testes e percentual de cobertura, não devem ser mantidas manualmente em múltiplos locais.
- Deve existir uma verificação automatizada para detectar divergências objetivas entre arquivos de configuração e documentação.
- O processo deve indicar qual arquivo é a fonte de verdade para cada metadado.
- Alterações de stack devem exigir atualização da documentação técnica correspondente.

## Arquivos e áreas afetadas

- `README.md`
- `docs/SPEC.md`
- `docs/specs/active/05-testes-automatizados.md`
- `docs/CHANGELOG.md`
- `package.json`
- `app.config.js`
- Scripts de validação e workflow de CI.

## Dados e persistência

- Não altera dados do aplicativo.
- `package.json` e `app.config.js` continuam sendo fontes de versão do app, conforme a política de release atual.
- As dependências declaradas e o lockfile devem ser usados para identificar a stack instalada.
- Não duplicar números de execução de testes em documentação estática, salvo quando identificados como histórico com data.

## Regras de validação

- Não inferir a versão do Expo somente pelo número do React Native ou vice-versa.
- Validar a consistência entre `package.json` e `app.config.js`.
- Não transformar a documentação em cópia integral de `package.json`; manter apenas informações úteis para usuários e contribuidores.
- Verificações automatizadas devem ser determinísticas e não depender de serviços externos.
- Atualização de dependências deve continuar seguindo a política de atualização coordenada do stack Expo.

## Critérios de aceite

- README e guia principal descrevem as versões atuais de Expo, React Native, React e Node.
- A versão do badge ou informação de release não diverge da versão configurada.
- Referências antigas a versões da stack são corrigidas ou identificadas como histórico.
- Dados voláteis de testes/cobertura possuem uma única fonte ou são apresentados com data e contexto.
- Existe um comando automatizado de verificação documental e ele é executado em CI.
- A falha da verificação apresenta arquivo/campo divergente e instrução objetiva de correção.
- A documentação de desenvolvimento explica como atualizar a stack sem deixar metadados contraditórios.

## Fora de escopo

- Reescrever toda a documentação histórica.
- Automatizar a geração integral do README.
- Alterar a política de versionamento ou release.
- Atualizar dependências apenas para fazer a documentação coincidir com versões antigas.

## Observações para IA

- Corrigir a documentação para refletir a configuração real, não fazer downgrade de dependências para coincidir com textos desatualizados.
- Diferenciar informação atual de registros históricos em changelog e relatórios datados.
- Manter o conteúdo em pt-BR.


## Decisões de implementação

- `package.json` é a fonte das versões declaradas de dependências; `package-lock.json` registra as versões resolvidas para instalação reproduzível.
- `package.json` e `app.config.js` devem manter a mesma versão do aplicativo. O badge do README e o primeiro título de versão do changelog devem acompanhar essa versão.
- `.nvmrc` é a fonte da versão recomendada do Node.js; o campo `engines` em `package.json` define a faixa compatível.
- README e `docs/SPEC.md` mantêm resumos úteis da stack, mas suas versões são verificadas automaticamente contra as fontes de configuração.
- Contagens e percentuais voláteis não são exibidos em badges estáticos. Relatórios de cobertura são gerados por `npm run test:coverage` e `npm run test:coverage:csv`; números históricos só permanecem quando têm data e são identificados como históricos.
- O comando `npm run check:docs` verifica versão, stack, badges, changelog e contagem de mini-specs. A verificação é executada no workflow Expo Doctor em pull requests.
- Referências históricas em changelog não são reescritas; divergências em documentos operacionais atuais devem ser corrigidas.

## Revisão de escopo e implementação — PR 73 (2026-11-29)

A revisão da branch `feat/22-consistencia-documentacao-tecnica` identificou entregas já presentes e divergências que ainda impedem considerar esta mini-spec concluída. Esta seção complementa os critérios originais e passa a orientar a finalização.

### Entregas já presentes na PR

- [x] README e `docs/SPEC.md` atualizados para a stack atual em linhas gerais.
- [x] Versão `1.13.0` sincronizada entre `package.json`, `package-lock.json` e `app.config.js`.
- [x] Badge de release e primeiro título do changelog sincronizados com a versão do app.
- [x] Removido o badge de contagem de testes mantido manualmente.
- [x] Criado o comando `npm run check:docs` e incluída sua execução no job `expo-doctor` do workflow `.github/workflows/build-apk_gh-release.yml`.
- [x] Índice de mini-specs atualizado para refletir a movimentação da Spec 22 para `active/`.

### Pendências identificadas na revisão

- [x] **Corrigir a versão exata do Expo na documentação.** O `package.json` declara `expo ~58.1.0`, mas o README informa `expo ~58.0.25`. O validador verifica apenas o major (`Expo SDK 58`) e, por isso, não detecta essa divergência.
- [x] **Remover o badge estático de cobertura do README.** O badge ainda exibe `93.38%`, embora a própria mini-spec determine que percentuais voláteis não sejam mantidos manualmente. Manter o link para os relatórios versionados, sem publicar um percentual fixo.
- [x] **Sincronizar `docs/README.md`.** O status atual ainda informa versão `1.11.0`, enquanto a branch já está em `1.13.0`. Revisar também a seção de métricas: os números devem estar associados à execução identificada e à data correspondente, sem serem apresentados como estado atual sem comprovação.
- [x] **Revisar o cabeçalho de `docs/SPEC.md`.** A última validação citada registra 439 testes no commit `1f5d909`, enquanto há registro posterior de 456 testes no workflow `46021328819`, de 27/11/2026. Atualizar a referência para a execução comprovada mais recente ou identificá-la explicitamente como histórica, sem misturar resultados de execuções diferentes.
- [x] **Completar a validação da stack no script.** Comparar a versão exata/range declarado do Expo no README e no guia principal com `package.json`; validar também a versão de npm documentada contra `package.json > engines`. Não inferir versões exatas apenas pelo major do SDK.
- [x] **Ampliar a validação do índice de mini-specs.** Além das contagens, verificar se cada arquivo numerado nas pastas `planned/`, `active/` e `done/` está listado no índice, se não há referências para arquivos inexistentes e se o status declarado no documento corresponde à pasta. Detectar números duplicados entre pastas.
- [x] **Revisar os comandos documentados no README.** Remover a duplicação de `npm run check:docs` e conferir se todos os comandos listados existem em `package.json`.
- [x] **Documentar o procedimento de manutenção da stack.** Explicar, em documentação de desenvolvimento, quais arquivos devem ser atualizados ao alterar Expo, React Native, React, Node/npm e versão do app, e quais verificações devem ser executadas antes de abrir o PR.
- [x] **Adicionar testes automatizados do verificador.** Cobrir cenários válidos e inválidos: documentação sincronizada, versão divergente, dependência divergente, badge volátil, contagem incorreta, arquivo de mini-spec não indexado, link quebrado e status incompatível. A saída de erro deve apontar arquivo, campo e correção esperada.
- [ ] **Comprovar a execução no CI.** O workflow foi atualizado para executar `npm run test:docs` e `npm run check:docs` no job `expo-doctor`, e o job `build` depende dele. A aprovação efetiva depende da execução desta PR. Confirmar que o job `expo-doctor` executa `npm run check:docs` em pull requests e que o job de build depende desse job. Corrigir a descrição da PR para apontar o workflow real (`.github/workflows/build-apk_gh-release.yml`), não um arquivo `expo-doctor.yml` inexistente.
- [x] **Alinhar o changelog ao estado real.** A entrada `1.13.0` não deve declarar a Spec 22 concluída enquanto houver pendências desta lista. Registrar a entrega como parcial/em andamento até a validação final; consolidar a conclusão somente quando todos os critérios forem atendidos.

### Plano de implementação restante

Executar na seguinte ordem, mantendo as alterações rastreáveis:

1. **Higienização documental:** concluída. Expo exato, badge de cobertura, referência histórica, índice da documentação e comandos do README foram corrigidos.
2. **Fortalecimento do verificador:** concluído. O script compara ranges exatos de dependências, Node/npm, versão do app, lockfile, comandos, links internos e integridade das mini-specs.
3. **Testes do verificador:** implementados em `scripts/check-docs-consistency.test.cjs`, com fixtures temporárias e cenários positivos/negativos; a execução local/CI ainda precisa ser confirmada.
4. **Documentação do processo:** concluída em `docs/STACK_MAINTENANCE.md`.
5. **Integração contínua:** configuração concluída no workflow existente. Falta comprovar a aprovação do job na execução desta PR.
6. **Fechamento documental:** documentos revisados. Manter esta mini-spec ativa até a execução CI aprovada e validação final.

### Critério de conclusão revisado

A Spec 22 só poderá ser movida para `done/` quando todas as pendências acima estiverem resolvidas, os testes do verificador cobrirem os cenários descritos, o workflow da PR estiver aprovado e os documentos operacionais não apresentarem divergências conhecidas. A existência do script e sua chamada no CI, isoladamente, não caracteriza conclusão.
