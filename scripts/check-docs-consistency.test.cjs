const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const test = require('node:test')

const script = path.join(__dirname, 'check-docs-consistency.cjs')

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gastometro-docs-'))
  const write = (file, content) => {
    const target = path.join(root, file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, content)
  }

  const pkg = {
    version: '1.0.0',
    dependencies: { expo: '~58.1.0', 'react-native': '0.88.1', react: '19.3.0' },
    engines: { node: '>=24 <=26', npm: '>=11 <=12' },
    scripts: { test: 'jest', 'check:docs': 'node scripts/check-docs-consistency.cjs' },
  }
  write('package.json', JSON.stringify(pkg, null, 2))
  write('package-lock.json', JSON.stringify({
    version: pkg.version,
    packages: {
      '': { version: pkg.version },
      'node_modules/expo': { version: '58.1.0' },
      'node_modules/react-native': { version: '0.88.1' },
      'node_modules/react': { version: '19.3.0' },
    },
  }, null, 2))
  write('app.config.js', "export default { expo: { version: '1.0.0' } }")
  write('.nvmrc', '24\n')
  write('README.md', [
    '[![Release](https://img.shields.io/badge/Release-v1.0.0-blue)](docs/CHANGELOG.md)',
    '- Expo SDK 58 (expo ~58.1.0).',
    '- React Native 0.88.1.',
    '- React 19.3.0.',
    '- Node 24 e npm 11.',
    '',
    '```bash',
    'npm run test',
    '```',
    '',
    '[Documentação](docs/README.md)',
  ].join('\n'))
  write('docs/SPEC.md', [
    '**Versão do App:** 1.0.0',
    '- Node 24 e npm 11.',
    '- Expo SDK 58 (expo ~58.1.0).',
    '- React Native `0.88.1`.',
    '- React `19.3.0`.',
    '- Dependabot semanal para dependências npm e GitHub Actions.',
    '## 3. Roadmap e status das mini-specs',
    '[Índice](specs/README.md)',
    'Consulte o índice oficial para verificar o status e a prioridade atuais.',
    '## 4. Stack Real do Projeto',
  ].join('\n'))
  write('docs/README.md', '# Documentação\n')
  write('docs/STACK_MAINTENANCE.md', '# Manutenção da stack\\n')
  write('docs/specs/active/47-documentacao-tecnica.md', 'Status: ativa\\n')
  write('docs/CHANGELOG.md', '## 1.0.0 - 2026-11-29\n')
  write('docs/specs/active/31-testes-automatizados.md', 'Status: ativa\nCompatibilidade com Expo SDK 58.\n')
  write('docs/specs/README.md', [
    '# Mini-specs',
    '## Implementadas',
    '- [Primeira](./done/01-primeira.md)',
    '## Ativas',
    '- [Segunda](./active/31-testes-automatizados.md)',
    '- [Quadragésima sétima](./active/47-documentacao-tecnica.md)',
    '## Planejadas',
    '- [Terceira](./planned/03-terceira.md)',
  ].join('\n'))
  write('docs/specs/done/01-primeira.md', 'Status: implementado\n')
  write('docs/specs/planned/03-terceira.md', 'Status: planejado\n')
  write('docs/specs/planned/README.md', '# Planejadas\n\n## Backlog\n\n- [Terceira](./03-terceira.md)\n')
  return root
}

function run(root) {
  return spawnSync(process.execPath, [script], {
    cwd: root,
    env: { ...process.env, GASTOMETRO_ROOT: root },
    encoding: 'utf8',
  })
}

function withFixture(callback) {
  const root = fixture()
  try {
    callback(root)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
}

test('aceita documentação e mini-specs consistentes', () => {
  withFixture((root) => {
    const result = run(root)
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /4 mini-specs indexadas/)
  })
})

test('descobre mini-specs com numeração variável sem alterar o verificador', () => {
  withFixture((root) => {
    const filename = '123-nova-area.md'
    fs.writeFileSync(path.join(root, 'docs/specs/active', filename), 'Status: ativa\\n')
    const index = path.join(root, 'docs/specs/README.md')
    fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace(
      '## Ativas',
      '## Ativas\\n- [Nova área](./active/' + filename + ')',
    ))
    const result = run(root)
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /5 mini-specs indexadas/)
  })
})

test('audita links de mini-specs descobertas dinamicamente', () => {
  withFixture((root) => {
    const filename = '123-nova-area.md'
    fs.writeFileSync(path.join(root, 'docs/specs/active', filename), 'Status: ativa\\n\\n[Referência](./arquivo-ausente.md)\\n')
    const index = path.join(root, 'docs/specs/README.md')
    fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace(
      '## Ativas',
      '## Ativas\\n- [Nova área](./active/' + filename + ')',
    ))
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /link interno quebrado/)
  })
})

test('detecta divergência do range exato do Expo', () => {
  withFixture((root) => {
    const readme = path.join(root, 'README.md')
    fs.writeFileSync(readme, fs.readFileSync(readme, 'utf8').replace('expo ~58.1.0', 'expo ~58.0.25'))
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /README\.md: range exato do Expo divergente/)
  })
})

test('detecta versão mínima do npm divergente', () => {
  withFixture((root) => {
    const spec = path.join(root, 'docs/SPEC.md')
    fs.writeFileSync(spec, fs.readFileSync(spec, 'utf8').replace('npm 11', 'npm 10'))
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /versão mínima do npm divergente/)
  })
})

test('detecta versão do aplicativo divergente no app.config.js', () => {
  withFixture((root) => {
    fs.writeFileSync(path.join(root, 'app.config.js'), "export default { expo: { version: '0.9.0' } }")
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /app.config.js version/)
  })
})

test('detecta dependência resolvida divergente no lockfile', () => {
  withFixture((root) => {
    const lockPath = path.join(root, 'package-lock.json')
    const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'))
    lock.packages['node_modules/react-native'].version = '0.87.0'
    fs.writeFileSync(lockPath, JSON.stringify(lock))
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /package-lock.json React Native/)
  })
})

test('rejeita badge estático de cobertura', () => {
  withFixture((root) => {
    const readme = path.join(root, 'README.md')
    fs.writeFileSync(readme, fs.readFileSync(readme, 'utf8') + '\n[![Coverage](https://img.shields.io/badge/Coverage-90.00%25-green)](docs/coverages/)')
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /badges com contagem de testes ou percentual de cobertura/)
  })
})

test('detecta mini-spec existente que não foi listada no índice', () => {
  withFixture((root) => {
    const index = path.join(root, 'docs/specs/README.md')
    fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace('- [Segunda](./active/31-testes-automatizados.md)\n', ''))
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /mini-spec não listada no índice/)
  })
})

test('detecta referência do índice para arquivo inexistente', () => {
  withFixture((root) => {
    const index = path.join(root, 'docs/specs/README.md')
    fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace('01-primeira.md', '01-ausente.md'))
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /referência para mini-spec inexistente/)
  })
})

test('aceita status concluído e status implementada com complemento', () => {
  withFixture((root) => {
    fs.writeFileSync(path.join(root, 'docs/specs/done/01-primeira.md'), 'Status: concluído\n')
    const result = run(root)
    assert.equal(result.status, 0, result.stderr)
  })
})

test('detecta status incompatível com a pasta da mini-spec', () => {
  withFixture((root) => {
    fs.writeFileSync(path.join(root, 'docs/specs/done/01-primeira.md'), 'Status: ativa\n')
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /status incompatível com a pasta/)
  })
})

test('detecta numeração duplicada entre pastas', () => {
  withFixture((root) => {
    const rootFile = path.join(root, 'docs/specs/planned/01-terceira.md')
    fs.renameSync(path.join(root, 'docs/specs/planned/03-terceira.md'), rootFile)
    const index = path.join(root, 'docs/specs/README.md')
    fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace('03-terceira.md', '01-terceira.md'))
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /número de mini-spec duplicado/)
  })
})

test('detecta links internos quebrados', () => {
  withFixture((root) => {
    const docs = path.join(root, 'docs/README.md')
    fs.writeFileSync(docs, '[Arquivo](nao-existe.md)')
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /link interno quebrado/)
  })
})

test('detecta comandos inexistentes e duplicados no README', () => {
  withFixture((root) => {
    const readme = path.join(root, 'README.md')
    fs.writeFileSync(readme, fs.readFileSync(readme, 'utf8').replace('npm run test\n', 'npm run ausente\nnpm run ausente\n'))
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /não existe em package.json/)
    assert.match(result.stderr, /aparece duplicado/)
  })
})


test('detecta mini-spec planejada ausente do README do backlog', () => {
  withFixture((root) => {
    fs.writeFileSync(path.join(root, 'docs/specs/planned/README.md'), '# Planejadas\n\n## Backlog\n')
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /mini-spec planejada não listada no backlog/)
  })
})

test('detecta link para mini-spec inexistente no README planejado', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/specs/planned/README.md')
    fs.writeFileSync(file, '# Planejadas\n\n## Backlog\n\n- [Ausente](./23-ausente.md)\n')
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /referência para mini-spec inexistente/)
  })
})

test('detecta declaração de backlog vazio quando há mini-spec planejada', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/specs/planned/README.md')
    fs.writeFileSync(file, '# Planejadas\n\nNão há mini-specs planejadas.\n')
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /backlog é declarado vazio/)
  })
})

test('detecta mini-spec listada na seção incorreta do índice geral', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/specs/README.md')
    const content = fs.readFileSync(file, 'utf8').replace('## Planejadas', '## Ativas').replace('## Ativas', '## Planejadas')
    fs.writeFileSync(file, content)
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /está na seção incorreta/)
  })
})


test('detecta link interno quebrado no guia de manutenção da stack', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/STACK_MAINTENANCE.md')
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, '# Manutenção\\n\\n[Referência](./arquivo-inexistente.md)\\n')
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /link interno quebrado/)
  })
})

test('detecta link duplicado no índice de mini-specs planejadas', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/specs/planned/README.md')
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8') + '\\n- [Terceira novamente](./03-terceira.md)\\n')
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /mini-spec listada mais de uma vez/)
  })
})

test('detecta link duplicado no índice geral de mini-specs', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/specs/README.md')
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8') + '\\n- [Terceira novamente](./planned/03-terceira.md)\\n')
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /mini-spec listada mais de uma vez/)
  })
})


test('detecta backlog declarado vazio no guia técnico quando há mini-spec planejada', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/SPEC.md')
    const content = fs.readFileSync(file, 'utf8').replace(
      'Consulte o índice oficial para verificar o status e a prioridade atuais.',
      'Não há mini-specs planejadas.\n\nConsulte o índice oficial para verificar o status e a prioridade atuais.',
    )
    fs.writeFileSync(file, content)
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /docs\/SPEC\.md: o backlog é declarado vazio/)
  })
})

test('detecta inventário manual de status no guia técnico', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/SPEC.md')
    const content = fs.readFileSync(file, 'utf8').replace(
      'Consulte o índice oficial para verificar o status e a prioridade atuais.',
      'As mini-specs 05 e 22 estão em andamento.\n\nConsulte o índice oficial para verificar o status e a prioridade atuais.',
    )
    fs.writeFileSync(file, content)
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /não replique a relação de mini-specs por status/)
  })
})

test('exige referência ao índice oficial no guia técnico', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/SPEC.md')
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('[Índice](specs/README.md)', 'Roadmap sem link'))
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /roadmap deve apontar para docs\/specs\/README\.md/)
  })
})


test('ignora menções a ausência de permissão fora do roadmap', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/SPEC.md')
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8') + '\nO app oferece fallback quando não há permissão de notificação.\n')
    const result = run(root)
    assert.equal(result.status, 0, result.stderr)
  })
})

test('ignora referência a mini-spec ativa fora do roadmap', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/SPEC.md')
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8') + '\nA mini-spec 21 permanece ativa até a validação manual.\n')
    const result = run(root)
    assert.equal(result.status, 0, result.stderr)
  })
})


test('detecta documentação desatualizada sobre os ecossistemas do Dependabot', () => {
  withFixture((root) => {
    const file = path.join(root, 'docs/SPEC.md')
    const content = fs.readFileSync(file, 'utf8').replace(
      'Dependabot semanal para dependências npm e GitHub Actions.',
      'Dependabot semanal para dependências npm.',
    )
    fs.writeFileSync(file, content)
    const result = run(root)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /ecossistemas do Dependabot desatualizados/)
  })
})


test('atualiza cobertura de linhas sem exigir badge estático no README', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gastometro-coverage-docs-'))
  try {
    const coverageReadme = path.join(root, 'docs', 'coverages', 'README.md')
    fs.mkdirSync(path.dirname(coverageReadme), { recursive: true })
    fs.writeFileSync(coverageReadme, '# Cobertura\\n\\nCobertura de linhas na última execução: 91.00%.\\n')

    const updateScript = path.join(__dirname, 'update-coverage-docs.js')
    const result = spawnSync(process.execPath, [updateScript, root, '94.34'], {
      encoding: 'utf8',
    })

    assert.equal(result.status, 0, result.stderr)
    assert.match(fs.readFileSync(coverageReadme, 'utf8'), /Cobertura de linhas na última execução: 94\.34%/)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
