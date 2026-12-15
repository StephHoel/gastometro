#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

function main() {
  const rootDir = process.argv[2]
  const lineCoverage = process.argv[3]

  if (!rootDir || !lineCoverage) {
    throw new Error('Uso: node scripts/update-coverage-docs.js <rootDir> <lineCoverage>')
  }

  const readmePath = path.join(rootDir, 'docs', 'coverages', 'README.md')
  let content = fs.readFileSync(readmePath, 'utf8')
  const pattern = /(Cobertura de linhas na última execução:\s*)([0-9]+(?:[.,][0-9]+)?%)/

  if (!pattern.test(content)) {
    throw new Error('Referência de cobertura de linhas não encontrada em docs/coverages/README.md')
  }

  content = content.replace(pattern, (_, prefix) => `${prefix}${lineCoverage}%`)
  fs.writeFileSync(readmePath, content, 'utf8')
}

try {
  main()
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.error('Falha ao atualizar cobertura na documentação:', message)
  process.exit(1)
}
