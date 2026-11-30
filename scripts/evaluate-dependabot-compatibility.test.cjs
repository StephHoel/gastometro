const assert = require('node:assert/strict')
const test = require('node:test')
const { evaluate } = require('./evaluate-dependabot-compatibility.cjs')

function job({ status = 'completed', install = 'success', dependencies = 'success', doctor = 'success' } = {}) {
  return {
    status,
    steps: [
      { name: 'Install dependencies', conclusion: install },
      { name: 'Check Expo SDK dependency compatibility', conclusion: dependencies },
      { name: 'Check Expo project health', conclusion: doctor },
    ],
  }
}

test('mantém PR aberta quando instalação e verificações Expo passam', () => {
  assert.equal(evaluate(job()), 'compatible')
})

test('classifica falha de compatibilidade do SDK como incompatível', () => {
  assert.equal(evaluate(job({ dependencies: 'failure', doctor: 'skipped' })), 'incompatible')
})

test('classifica falha do Expo Doctor como incompatível', () => {
  assert.equal(evaluate(job({ doctor: 'failure' })), 'incompatible')
})

test('não fecha PR quando a instalação falha', () => {
  assert.equal(evaluate(job({ install: 'failure', dependencies: 'skipped', doctor: 'skipped' })), 'manual')
})

test('não fecha PR quando a execução é cancelada', () => {
  assert.equal(evaluate(job({ status: 'completed', dependencies: 'cancelled', doctor: 'skipped' })), 'manual')
})

test('não fecha PR quando as verificações não concluem', () => {
  assert.equal(evaluate(job({ dependencies: 'success', doctor: 'skipped' })), 'manual')
})

test('não fecha PR quando o job ainda está em execução', () => {
  assert.equal(evaluate(job({ status: 'in_progress' })), 'manual')
})

test('ignora falhas fora dos passos de compatibilidade quando ambos passaram', () => {
  const current = job()
  current.conclusion = 'failure'
  current.steps.push({ name: 'Post Checkout', conclusion: 'failure' })
  assert.equal(evaluate(current), 'compatible')
})
