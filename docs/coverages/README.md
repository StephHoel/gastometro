# Relatórios de Cobertura

Os arquivos CSV de cobertura são gerados pelo comando:

```bash
npm run test:coverage:csv
```

Formato do nome:

- `YYYY-MM-DD_HH-MM.csv`

Header do CSV:

- `File;% Stmts;% Branch;% Funcs;% Lines;Uncovered Line #s`

Observação:

- Cada execução gera um novo arquivo neste diretório.
- Preserve os relatórios anteriores: eles representam medições históricas de versões diferentes do código.

## Histórico de execuções automatizadas

Cobertura de linhas na última execução: 96,48%.

A medição numérica histórica de referência é a execução `46458774542` (30/11/2026): 96,48% de cobertura de linhas. A linha acima é um marcador consumido por `scripts/update-coverage-docs.js` e deve ser preservada para que o workflow atualize automaticamente o percentual a cada execução.

Os CSVs versionados neste diretório chegam até `2026-06-24_16-33.csv`. O workflow de CI executa `npm run test:coverage:csv` e publica os relatórios de `docs/coverages/` como artefato `cobertura-jest-<run_id>`, preservando os arquivos históricos versionados.

A execução de referência que encerrou a implementação, no workflow `46458774542` (30/11/2026), aprovou **544 testes em 81 suítes**. A cobertura foi de **94,61% em statements, 88,08% em branches, 95,28% em funções e 96,48% em linhas**. O artefato `cobertura-jest-46458774542` contém o CSV daquela execução.

A revalidação de código mais recente registrada ocorreu no workflow `49560045071`, em 15/12/2026, no commit `d4fadcee18fdc3a38535caede6edaa499b65b860`. TypeScript, Biome, suítes críticas isoladas, Jest completo com exportação CSV, acessibilidade/contraste WCAG AA, Expo Doctor, consistência documental, verificação de versão, E2E web SPA e CodeQL foram aprovados. O job Android `Build and Release` terminou como `cancelled`, sem confirmação de APK. Essa execução ocorreu antes dos commits documentais posteriores desta PR, portanto não deve ser apresentada como validação do HEAD atual. Os percentuais detalhados acima permanecem os valores numéricos publicados no artefato de 30/11; a revalidação de 15/12 não substitui nem atualiza essa medição.

A auditoria também corrigiu `scripts/test-coverage-csv.sh`: o código de saída do Jest agora é preservado sem depender do status de um pipeline com `tee`. Assim, falhas de testes interrompem o job antes que a publicação do artefato seja considerada bem-sucedida.

Essa medição sucede a execução histórica de 22/11/2026 (workflow `45043861533`, 303 testes em 50 suítes: 96,57% statements, 91,90% branches, 96,21% funções e 97,87% linhas). Os percentuais não devem ser comparados como regressão direta sem considerar a expansão do escopo de testes.

O workflow `46021328819` inclui fixtures não vazias nas seis coleções e aprovou as três execuções E2E após ampliar as asserções de restauração/mesclagem. Também confirmou que o build Android só inicia após o E2E passar. O job de build Android Release iniciou após o E2E, mas foi cancelado durante `assembleRelease`; essa execução não confirmou a geração do APK. A cobertura Jest não é alterada pelo script E2E.


A medição de 30/11 sucede a execução de 540 testes no workflow `46444778219` (94,41% statements, 87,96% branches, 95,28% functions e 96,26% lines). Os testes complementares da Spec 05 ampliaram a cobertura de alertas de lembretes e de recuperação de escritas pendentes no armazenamento.
