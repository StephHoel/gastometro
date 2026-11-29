const fs = require('node:fs')
const path = require('node:path')

const root = process.env.GASTOMETRO_ROOT || process.cwd()
const errors = []

function read(file) {
  const absolute = path.join(root, file)
  if (!fs.existsSync(absolute)) {
    errors.push(file + ': arquivo obrigatório não encontrado.')
    return ''
  }
  return fs.readFileSync(absolute, 'utf8')
}

function readJson(file) {
  try {
    return JSON.parse(read(file))
  } catch (error) {
    errors.push(file + ': JSON inválido (' + error.message + ').')
    return {}
  }
}

function assertIncludes(file, content, expected, description) {
  if (!content.includes(expected)) {
    errors.push(file + ': ' + description + '. Esperado encontrar "' + expected + '". Atualize a documentação ou a fonte de configuração correspondente.')
  }
}

function assertEqual(label, actual, expected) {
  if (actual !== expected) {
    errors.push(label + ': esperado "' + expected + '", encontrado "' + actual + '".')
  }
}

function validateLinks(file, content) {
  const expression = /!?\[[^\]]*\]\(([^)]+)\)/g
  for (const match of content.matchAll(expression)) {
    const destination = match[1].trim().replace(/^<|>$/g, '')
    if (!destination || /^(?:[a-z]+:)?\/\//i.test(destination) || /^(?:mailto:|tel:|data:)/i.test(destination) || destination.startsWith('#')) continue

    const target = decodeURIComponent(destination.split('#')[0].split('?')[0])
    if (!target) continue
    const absolute = path.resolve(path.dirname(path.join(root, file)), target)
    if (!absolute.startsWith(path.resolve(root) + path.sep) && absolute !== path.resolve(root)) {
      errors.push(file + ': link "' + destination + '" aponta para fora do repositório.')
    } else if (!fs.existsSync(absolute)) {
      errors.push(file + ': link interno quebrado "' + destination + '". Corrija o caminho ou remova a referência.')
    }
  }
}

function validateMiniSpecs(index) {
  const statuses = ['planned', 'active', 'done']
  const indexed = new Map()
  const numbers = new Map()
  const discovered = []

  for (const status of statuses) {
    const directory = path.join(root, 'docs', 'specs', status)
    if (!fs.existsSync(directory)) {
      errors.push('docs/specs/' + status + '/: diretório obrigatório não encontrado.')
      continue
    }

    const files = fs.readdirSync(directory, { withFileTypes: true })
      .filter((entry) => entry.isFile() && /^\d{2}-.+\.md$/i.test(entry.name))
      .map((entry) => entry.name)

    for (const filename of files) {
      const relative = './' + status + '/' + filename
      const number = filename.slice(0, 2)
      if (numbers.has(number)) {
        errors.push('docs/specs/: número de mini-spec duplicado "' + number + '" em ' + numbers.get(number) + ' e ' + relative + '. Renumere um dos arquivos.')
      } else {
        numbers.set(number, relative)
      }

      discovered.push(relative)

      const document = read('docs/specs/' + status + '/' + filename)
      const declaredStatus = (document.match(/^Status:\s*(.+)$/im) || [])[1]?.trim().toLowerCase() || ''
      const valid = status === 'planned'
        ? /^planejad[oa]/.test(declaredStatus)
        : status === 'active'
          ? /^ativ[oa]/.test(declaredStatus)
          : /^(?:implementad[oa]|conclu[ií]d[oa])(?:\\b|[\\s(]|$)/.test(declaredStatus)

      if (!valid) {
        const expected = status === 'planned' ? 'planejado' : status === 'active' ? 'ativa' : 'implementado ou concluída'
        errors.push('docs/specs/' + status + '/' + filename + ': status incompatível com a pasta. Esperado "' + expected + '", encontrado "' + (declaredStatus || '(ausente)') + '".')
      }
    }
  }

  const linkExpression = /\]\(\.\/(planned|active|done)\/(\d{2}-.+?\.md)\)/g
  for (const match of index.matchAll(linkExpression)) {
    const relative = './' + match[1] + '/' + match[2]
    indexed.set(relative, (indexed.get(relative) || 0) + 1)
    if (indexed.get(relative) > 1) {
      errors.push('docs/specs/README.md: mini-spec listada mais de uma vez: "' + relative + '".')
    }
    const absolute = path.join(root, 'docs', 'specs', match[1], match[2])
    if (!fs.existsSync(absolute)) {
      errors.push('docs/specs/README.md: referência para mini-spec inexistente: "' + relative + '". Remova o link ou restaure o arquivo.')
    }
  }

  for (const relative of discovered) {
    if (!indexed.has(relative)) {
      errors.push('docs/specs/README.md: mini-spec não listada no índice: "' + relative + '". Adicione um link na seção de status correspondente.')
    }
  }
}

function validateDocumentedCommands(readme, pkg) {
  for (const block of readme.matchAll(/\`\`\`(?:bash|sh|shell)?\s*\n([\s\S]*?)\`\`\`/g)) {
    const seen = new Set()
    for (const match of block[1].matchAll(/\bnpm run ([\w:-]+)/g)) {
      const command = match[1]
      if (!pkg.scripts?.[command]) {
        errors.push('README.md: comando "npm run ' + command + '" não existe em package.json > scripts. Corrija o comando ou crie o script correspondente.')
      }
      if (seen.has(command)) {
        errors.push('README.md: comando "npm run ' + command + '" aparece duplicado no mesmo bloco de comandos.')
      }
      seen.add(command)
    }
  }
}

function validate() {
  const pkg = readJson('package.json')
  const lock = readJson('package-lock.json')
  const readme = read('README.md')
  const spec = read('docs/SPEC.md')
  const testSpec = read('docs/specs/active/05-testes-automatizados.md')
  const specIndex = read('docs/specs/README.md')
  const changelog = read('docs/CHANGELOG.md')
  const appConfig = read('app.config.js')
  const nodeVersion = read('.nvmrc').trim()
  const docsReadme = read('docs/README.md')

  const version = pkg.version || ''
  const expoRange = pkg.dependencies?.expo || ''
  const expoVersion = expoRange.replace(/^[~^]/, '')
  const expoMajor = expoVersion.split('.')[0]
  const reactNative = pkg.dependencies?.['react-native'] || ''
  const react = pkg.dependencies?.react || ''
  const nodeEngine = pkg.engines?.node || ''
  const npmEngine = pkg.engines?.npm || ''
  const nodeMinimum = nodeEngine.match(/>=\s*(\d+)/)?.[1]
  const npmMinimum = npmEngine.match(/>=\s*(\d+)/)?.[1]

  assertEqual('package-lock.json version', lock.version, version)
  assertEqual('package-lock.json packages[""] version', lock.packages?.['']?.version, version)
  assertEqual('package-lock.json Expo', lock.packages?.['node_modules/expo']?.version, expoVersion)
  assertEqual('package-lock.json React Native', lock.packages?.['node_modules/react-native']?.version, reactNative)
  assertEqual('package-lock.json React', lock.packages?.['node_modules/react']?.version, react)

  const appVersion = appConfig.match(/version:\s*['"]([^'"]+)['"]/)
  assertEqual('app.config.js version', appVersion?.[1] ?? '(não encontrada)', version)

  const readmeBadge = readme.match(/badge\/Release-v([0-9]+\.[0-9]+\.[0-9]+)-blue/)
  assertEqual('README release badge', readmeBadge?.[1] ?? '(não encontrado)', version)

  const changelogVersion = changelog.match(/^##\s+([0-9]+\.[0-9]+\.[0-9]+)/m)
  assertEqual('primeira versão do CHANGELOG.md', changelogVersion?.[1] ?? '(não encontrada)', version)

  if (!expoRange) errors.push('package.json: dependência expo não declarada.')
  assertIncludes('README.md', readme, 'expo ' + expoRange, 'range exato do Expo divergente')
  assertIncludes('docs/SPEC.md', spec, 'expo ' + expoRange, 'range exato do Expo divergente')
  assertIncludes('README.md', readme, 'Expo SDK ' + expoMajor, 'major do SDK Expo divergente')
  assertIncludes('README.md', readme, 'React Native ' + reactNative, 'versão do React Native divergente')
  assertIncludes('README.md', readme, 'React ' + react, 'versão do React divergente')
  assertIncludes('docs/SPEC.md', spec, 'Expo SDK ' + expoMajor, 'major do SDK Expo divergente')
  assertIncludes('docs/SPEC.md', spec, 'React Native `' + reactNative + '`', 'versão do React Native divergente')
  assertIncludes('docs/SPEC.md', spec, 'React `' + react + '`', 'versão do React divergente')
  assertIncludes('docs/SPEC.md', spec, '**Versão do App:** ' + version, 'versão do app divergente')

  if (nodeMinimum && Number(nodeVersion) < Number(nodeMinimum)) {
    errors.push('.nvmrc: Node ' + nodeVersion + ' está abaixo do mínimo declarado em package.json > engines.node (' + nodeEngine + ').')
  }
  if (npmMinimum) {
    assertIncludes('README.md', readme, 'npm ' + npmMinimum, 'versão mínima do npm divergente de package.json > engines.npm')
    assertIncludes('docs/SPEC.md', spec, 'npm ' + npmMinimum, 'versão mínima do npm divergente de package.json > engines.npm')
  }
  assertIncludes('README.md', readme, 'Node ' + nodeVersion, 'versão recomendada do Node divergente de .nvmrc')
  assertIncludes('docs/SPEC.md', spec, 'Node ' + nodeVersion, 'versão recomendada do Node divergente de .nvmrc')
  assertIncludes('docs/specs/active/05-testes-automatizados.md', testSpec, 'Expo SDK ' + expoMajor, 'compatibilidade do Expo não documentada')

  if (/badge\/Tests-\d+%20passing|badge\/Coverage-[\d.]+%25/i.test(readme)) {
    errors.push('README.md: remova badges com contagem de testes ou percentual de cobertura mantidos manualmente.')
  }
  if (/Cobertura de Testes:\s*[\d.]+%/i.test(spec)) {
    errors.push('docs/SPEC.md: não mantenha percentual de cobertura volátil no cabeçalho; consulte os relatórios gerados.')
  }

  validateDocumentedCommands(readme, pkg)
  validateMiniSpecs(specIndex)

  for (const file of ['README.md', 'docs/SPEC.md', 'docs/README.md', 'docs/specs/README.md']) {
    const content = file === 'README.md' ? readme : file === 'docs/SPEC.md' ? spec : file === 'docs/README.md' ? docsReadme : specIndex
    validateLinks(file, content)
  }

  return errors
}

const result = validate()
if (result.length > 0) {
  console.error('Falha na verificação de consistência documental:')
  for (const error of result) console.error('- ' + error)
  process.exitCode = 1
} else {
  const specCount = ['planned', 'active', 'done'].reduce((total, status) => {
    const directory = path.join(root, 'docs', 'specs', status)
    return total + fs.readdirSync(directory).filter((name) => /^\d{2}-.+\.md$/i.test(name)).length
  }, 0)
  console.log('Consistência documental validada:')
  console.log('- versão ' + pkgVersion(root) + ' alinhada entre configuração, lockfile, README e changelog')
  console.log('- stack e faixas de Node/npm alinhadas às fontes de configuração')
  console.log('- ' + specCount + ' mini-specs indexadas, com status e numeração consistentes')
  console.log('- links internos e comandos documentados válidos')
  console.log('- indicadores voláteis de testes e cobertura ausentes de badges estáticos')
}

function pkgVersion(directory) {
  return JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8')).version
}
