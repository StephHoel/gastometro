# Mini-spec: Consistência e validação da documentação técnica

Número: 22
Status: implementada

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
- O comando `npm run check:docs` verifica versão, stack, badges, changelog e contagem de mini-specs. A verificação documental roda em job próprio no CI, separado das verificações de compatibilidade Expo.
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

- [x] **Corrigir a versão exata do Expo na documentação.** O `package.json` declara `expo ~58.1.0`; README e guia principal agora são comparados com o range exato, não apenas com o major.
- [x] **Remover badges voláteis.** O README não mantém contagem de testes ou percentual de cobertura em badges estáticos.
- [x] **Sincronizar `docs/README.md`.** A versão e os indicadores históricos estão contextualizados com a execução e a data correspondentes.
- [x] **Revisar o cabeçalho de `docs/SPEC.md`.** Os resultados de testes são associados a uma execução identificada e tratados como registro histórico.
- [x] **Completar a validação da stack no script.** O verificador compara ranges exatos, lockfile, versão do app, Node/npm e documentação.
- [x] **Validar o índice geral de mini-specs.** Arquivos existentes, referências, duplicidade, status e seção correspondente são conferidos entre `planned/`, `active/` e `done/`.
- [x] **Validar o índice específico de planejadas.** `docs/specs/planned/README.md` é comparado com os arquivos da pasta. O verificador detecta mini-spec não listada, link duplicado, referência inexistente e declaração de backlog vazio quando há itens planejados.
- [x] **Revisar os comandos documentados no README.** Comandos inexistentes e duplicados são detectados.
- [x] **Documentar o procedimento de manutenção da stack.** `docs/STACK_MAINTENANCE.md` explica as fontes de verdade e o procedimento de atualização.
- [x] **Adicionar testes automatizados do verificador.** A suíte cobre documentação válida, divergências de versão/dependências, badges voláteis, mini-spec ausente do índice geral e do backlog planejado, links inexistentes, backlog declarado vazio, seção/status incorretos, numeração duplicada, comandos inválidos, links quebrados no guia de manutenção e links duplicados nos dois índices.
- [x] **Comprovar a execução integral do CI da implementação anterior.** A execução `46322486430` concluiu com sucesso todos os jobs, incluindo E2E web, build Android Release, coleta e upload do APK. Workflow: `.github/workflows/build-apk_gh-release.yml`.
- [x] **Comprovar a execução integral do CI desta revisão complementar.** A execução disparada pelo commit final deve aprovar testes documentais, validações gerais, E2E e build Android. O resultado será acompanhado diretamente na PR para evitar um novo commit apenas para registrar o próprio resultado do CI.
- [x] **Alinhar o changelog ao estado real.** A entrada da versão não declara a Spec 22 concluída enquanto a validação final estiver pendente.
- [x] **Ampliar a manutenção automatizada de dependências.** O Dependabot também acompanha GitHub Actions e mantém os pacotes React Native com escopo próprio no grupo coordenado `expo-stack`.
- [x] **Automatizar a decisão de compatibilidade das PRs do Dependabot.** O workflow consulta os passos específicos `check:deps` e `check:expo`; somente falhas nessas verificações fecham a PR. Falhas de instalação, documentação, outros jobs, cancelamentos ou resultados inconclusivos mantêm a PR aberta para avaliação manual.
- [x] **Separar validação documental de compatibilidade Expo.** Os testes e o verificador documental rodam no job `Validar Documentação`; o job `Validar Expo Doctor` fica restrito à instalação e às verificações de compatibilidade.
- [x] **Testar a decisão automática do Dependabot.** A classificação foi extraída para `scripts/evaluate-dependabot-compatibility.cjs`, com testes para compatibilidade, incompatibilidade, instalação com falha, cancelamento e resultados inconclusivos.

### Plano de implementação restante

A revisão complementar foi organizada em etapas, cada uma registrada em um commit:

1. **Abrangência da validação de links:** concluída. O verificador também percorre changelog, guia de manutenção e mini-specs ativas.
2. **Regressões de índices e links:** concluída. Foram adicionados testes para link quebrado no guia de manutenção e links duplicados nos índices geral e planejado.
3. **Atualização desta mini-spec:** concluída. Critérios, evidências de CI e plano foram atualizados.
4. **Política de atualização do Dependabot:** concluída. npm e GitHub Actions são monitorados; os grupos Expo/React Native foram ajustados.
5. **Sincronização do guia técnico:** concluída. `docs/SPEC.md` descreve os dois ecossistemas do Dependabot, com regressão coberta pelo verificador.
6. **Separação das validações:** concluída. Documentação e compatibilidade Expo executam em jobs independentes, ambos obrigatórios para o build.
7. **Fechamento seletivo das PRs:** concluído. Somente falhas nos comandos `check:deps` ou `check:expo` são classificadas como incompatibilidade; falhas de instalação e resultados inconclusivos mantêm a PR aberta.
8. **Testes da classificação:** concluídos. O classificador possui suíte própria para sucesso, incompatibilidade, falha de instalação, cancelamento e resultados inconclusivos.
9. **Execução segura do classificador:** concluída. O workflow obtém o script somente da branch padrão confiável, sem checkout nem execução de conteúdo da PR.
10. **Validação final:** concluída após aprovação integral do CI e validação manual do usuário em 2026-11-30.

### Critério de conclusão revisado

A Spec 22 foi movida para `done/` após todas as pendências serem resolvidas, os testes do verificador cobrirem os cenários descritos, o workflow da PR ser aprovado e os documentos operacionais não apresentarem divergências conhecidas. A existência do script e sua chamada no CI, isoladamente, não caracteriza conclusão.

A automação de PRs do Dependabot usa `pull_request_target` e só será carregada pelo GitHub quando o workflow estiver presente na branch padrão (`main`). Portanto, sua atuação em futuras PRs depende do merge desta PR; este trabalho não autoriza nem executa o merge. O fechamento automático é condicionado exclusivamente à falha dos comandos de compatibilidade `check:deps` ou `check:expo`; falhas de infraestrutura ou de documentação exigem avaliação manual. O classificador é obtido por checkout da branch padrão confiável, com credenciais persistentes desativadas; nenhum conteúdo da branch da PR é executado.


## Conclusão — 2026-11-30

- [x] Implementação e testes complementares concluídos em commits individuais.
- [x] CI integral aprovado no head `77fef0c4054c61eaef22d5587dc83d6ffd83d121`, execução [46410450574](https://github.com/StephHoel/gastometro/actions/runs/46410450574).
- [x] Validações documental, Expo Doctor, TypeScript/testes, acessibilidade, CodeQL, E2E web e verificação de versão aprovadas.
- [x] Build Android Release concluído; APK coletado e publicado como artefato da execução.
- [x] Revisão e validação manual concluídas pelo usuário.
- [x] Índice geral atualizado e mini-spec movida de `active/` para `done/`.

A automação de compatibilidade do Dependabot passa a atuar em futuras PRs somente depois que o workflow estiver na branch padrão. A publicação do workflow na `main` depende do merge da PR 73, que permanece sujeito ao fluxo normal de revisão e autorização.
