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

## Última execução automatizada registrada

Cobertura de linhas na última execução: 94.34%.

Os CSVs versionados neste diretório chegam até `2026-06-24_16-33.csv`. O workflow de CI agora executa `npm run test:coverage:csv` e publica os relatórios de `docs/coverages/` como artefato `cobertura-jest-<run_id>`, preservando os arquivos históricos versionados.

A execução do job `Validar Codigo e Testes` no workflow `46429224814`, commit `6ac016c0502ba584863a727a781e414328ec30b7`, em 30/11/2026, aprovou 522 testes em 79 suítes. A cobertura foi de 92,50% em statements, 85,94% em branches, 91,38% em funções e 94,34% em linhas. O `ReminderStore.ts` atingiu 98,82% em statements, 87,09% em branches, 100% em funções e 100% em linhas.

Essa medição sucede a execução histórica de 22/11/2026 (workflow `45043861533`, 303 testes em 50 suítes: 96,57% statements, 91,90% branches, 96,21% funções e 97,87% linhas). Os percentuais não devem ser comparados como regressão direta sem considerar a expansão do escopo de testes.

O workflow `46021328819` inclui fixtures não vazias nas seis coleções e aprovou as três execuções E2E após ampliar as asserções de restauração/mesclagem. Também confirmou que o build Android só inicia após o E2E passar. O job de build Android Release iniciou após o E2E, mas foi cancelado durante `assembleRelease`; essa execução não confirmou a geração do APK. A cobertura Jest não é alterada pelo script E2E.
