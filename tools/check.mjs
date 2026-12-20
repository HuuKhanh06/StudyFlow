import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const git = (...args) => execFileSync('git', args, {encoding:'utf8'})
const files = git('ls-files','-z').split('\0').filter(Boolean)
const errors = []
for (const f of files) {
  if (/(^|\/)(\.env(?!\.example$).*|deadlines\.json|DUE-.*\.(json|md)|.*\.(pem|p12|key|dump|bak)|dist\/data\.js)$/i.test(f)) {
    errors.push('Private file path: '+f)
    continue
  }
  if (/\.(mjs|cjs|js)$/.test(f)) execFileSync(process.execPath,['--check','--',f])
  if (/\.json$/.test(f)) JSON.parse(readFileSync(f,'utf8'))
  if (/\.(js|mjs|cjs|json|md|yml|yaml|sql|ts|tsx|html|txt|env\.example)$/i.test(f)) {
    const text = readFileSync(f,'utf8')
    if (/sb_secret_[A-Za-z0-9_-]{12,}|postgres(?:ql)?:\/\/[^\s/]+:[^\s/]+@|e-study\.due\.udn\.vn\//i.test(text)) errors.push('Check sensitive content: '+f)
  }
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
else console.log('Basic checks passed for '+files.length+' tracked files')
