const fs = require('node:fs')

function stepConclusion(job, name) {
  const steps = Array.isArray(job.steps) ? job.steps : []
  const matching = steps.filter((step) => step.name === name)
  return matching.at(-1)?.conclusion || ''
}

function evaluate(job) {
  if (!job || job.status !== 'completed') return 'manual'

  const install = stepConclusion(job, 'Install dependencies')
  const dependencies = stepConclusion(job, 'Check Expo SDK dependency compatibility')
  const doctor = stepConclusion(job, 'Check Expo project health')

  if (dependencies === 'failure' || doctor === 'failure') return 'incompatible'
  if (install === 'success' && dependencies === 'success' && doctor === 'success') return 'compatible'

  return 'manual'
}

if (require.main === module) {
  try {
    const job = JSON.parse(fs.readFileSync(0, 'utf8'))
    process.stdout.write(evaluate(job))
  } catch {
    process.stdout.write('manual')
    process.exitCode = 1
  }
}

module.exports = { evaluate }
