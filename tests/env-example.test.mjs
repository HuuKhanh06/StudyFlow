import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const checker = fileURLToPath(new URL('../tools/check.mjs', import.meta.url))
for (const [name, value, status] of [
  ['placeholder', 'replace-me', 0],
  ['synthetic secret', 'sb_' + 'secret_' + 'x'.repeat(16), 1]
]) {
  test('env template with ' + name, t => {
    const cwd = mkdtempSync(join(tmpdir(), 'studyflow-check-'))
    t.after(() => rmSync(cwd, { recursive: true, force: true }))
    execFileSync('git', ['init', '-q'], { cwd })
    writeFileSync(join(cwd, '.env.example'), 'KEY=' + value)
    execFileSync('git', ['add', '-f', '.env.example'], { cwd })
    const result = spawnSync(process.execPath, [checker], { cwd, encoding: 'utf8' })
    assert.equal(result.status, status, result.stderr)
    if (status) assert.match(result.stderr, /Check sensitive content: \.env\.example/)
    assert.ok(!(result.stdout + result.stderr).includes(value))
  })
}
