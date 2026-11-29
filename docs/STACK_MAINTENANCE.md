# Manutenção da stack e da documentação técnica

Este guia define como atualizar a stack sem deixar README, guia técnico, lockfile e automações com versões contraditórias.

## Fontes de verdade

| Informação | Fonte de verdade | Documentos derivados |
| --- | --- | --- |
| Versão do aplicativo | `package.json` e `app.config.js` | Badge do README e primeiro título de `docs/CHANGELOG.md` |
| Dependências declaradas | `package.json` | README e `docs/SPEC.md` |
| Dependências resolvidas | `package-lock.json` | Validação de instalação reproduzível |
| Versão recomendada do Node | `.nvmrc` | README e `docs/SPEC.md` |
| Faixas compatíveis de Node/npm | `package.json > engines` | README e `docs/SPEC.md` |
| Status das mini-specs | Arquivos e pastas em `docs/specs/{planned,active,done}/` | `docs/specs/README.md` |
| Histórico de release | `docs/CHANGELOG.md` | Referências históricas no README e no guia técnico |

Não use valores copiados de uma documentação antiga para decidir versões. Atualize primeiro as fontes de configuração e depois os documentos derivados.

## Atualização da stack Expo

Ao atualizar Expo, React Native ou React:

1. Altere as dependências coordenadamente em `package.json`, seguindo a compatibilidade recomendada pelo Expo.
2. Atualize o lockfile com o gerenciador de pacotes definido pelo projeto. Não edite versões resolvidas manualmente.
3. Revise os pacotes `expo-*` e execute `npm run check:deps` e `npm run check:expo`.
4. Atualize as versões exatas documentadas em `README.md` e na seção "Stack Real do Projeto" de `docs/SPEC.md`.
5. Revise mini-specs ativas que citem requisitos ou compatibilidade da stack.
6. Execute `npm run check:docs` e `npm run test:docs`.

O major do SDK não substitui a versão declarada do pacote. Por exemplo, documentar apenas "Expo SDK 58" não é suficiente: o range exato de `expo` também deve coincidir com `package.json`.

## Atualização de Node.js e npm

1. Atualize `.nvmrc` com a versão recomendada do Node.
2. Atualize `package.json > engines.node` e `package.json > engines.npm` com as faixas suportadas.
3. Revise as versões documentadas no README e em `docs/SPEC.md`.
4. Ajuste a versão do Node configurada nos workflows do GitHub Actions quando necessário.
5. Confirme que a versão recomendada está dentro da faixa declarada e que a versão mínima do npm está documentada.
6. Execute `npm run check:docs` e `npm run test:docs`.

## Atualização da versão do aplicativo

Use o fluxo oficial `npm run new-version`. Confirme que `package.json`, `package-lock.json` e `app.config.js` ficaram sincronizados. Atualize o badge de release no README e o primeiro título de versão no changelog. Não mantenha badges estáticos de quantidade de testes ou percentual de cobertura.

## Manutenção das mini-specs

- Crie cada mini-spec em `planned/` com prefixo numérico sequencial.
- Ao iniciar o trabalho, mova o arquivo para `active/` e ajuste o campo `Status:`.
- Ao concluir e validar, mova para `done/` e use status `implementado` ou `concluída`.
- Atualize o índice `docs/specs/README.md` na mesma alteração.
- Não reutilize números e não mantenha links para arquivos removidos.
- Registros históricos devem ser identificados como históricos e conter data/contexto.

## Verificações antes de abrir um pull request

Execute, conforme o escopo:

```bash
npm ci
npm run test:docs
npm run check:docs
npm run check:ts
npm run test:coverage
npm run check:deps
npm run check:expo
```

O workflow `.github/workflows/build-apk_gh-release.yml` executa `test:docs` e `check:docs` no job `expo-doctor`. O job de build depende desse job, portanto uma inconsistência documental ou falha nos testes do verificador bloqueia a etapa de build.

## Como interpretar falhas

O verificador aponta o arquivo e o campo que precisam ser corrigidos. Corrija a fonte derivada ou a fonte de configuração indicada pela mensagem; não remova a validação para acomodar divergências. Se uma regra legítima de documentação mudar, atualize o verificador e seus testes na mesma alteração.
