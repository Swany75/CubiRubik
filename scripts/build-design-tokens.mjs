import { readFile, writeFile } from 'node:fs/promises'
const source = await readFile('src/design-system/tokens.json', 'utf8')
const t = JSON.parse(source)
const kebab = value => value.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())
const rules = []
for (const [name, values] of Object.entries(t.color)) {
  rules.push((name === 'light' ? ':root, :root[data-theme="light"]' : ':root[data-theme="dark"]') + ' {\n  color-scheme: ' + name + ';\n' +
    Object.entries(values).map(([key, value]) => '  --' + kebab(key) + ': ' + value + ';').join('\n') + '\n}')
}
const vars = ['--font-system: ' + t.typography.family, '--font-mono: ' + t.typography.mono]
for (const group of ['space', 'radius', 'border', 'size']) for (const [key, value] of Object.entries(t[group])) vars.push('--' + group + '-' + kebab(key) + ': ' + value + 'px')
for (const [key, value] of Object.entries(t.shadow)) vars.push('--shadow-' + key + ': ' + value)
for (const [key, value] of Object.entries(t.motion.duration)) vars.push('--duration-' + key + ': ' + value + 'ms')
for (const [key, value] of Object.entries(t.motion.easing)) vars.push('--ease-' + key + ': cubic-bezier(' + value.join(', ') + ')')
for (const [key, value] of Object.entries(t.layout)) vars.push('--layout-' + kebab(key) + ': ' + value + (key === 'columns' ? '' : 'px'))
for (const [key, value] of Object.entries(t.zIndex)) vars.push('--z-' + key + ': ' + value)
for (const [key, value] of Object.entries(t.cube.colors)) vars.push('--cube-' + key + ': ' + value)
for (const [key, value] of Object.entries(t.cube)) if (key !== 'colors') vars.push('--cube-' + kebab(key) + ': ' + value)
for (const [key, value] of Object.entries(t.typography.scale)) {
  vars.push('--type-' + key + ': ' + value.size, '--line-' + key + ': ' + value.line, '--weight-' + key + ': ' + value.weight)
}
rules.push(':root {\n' + vars.map(value => '  ' + value + ';').join('\n') + '\n}')
for (const key of Object.keys(t.typography.scale)) rules.push('.type-' + key + ' { font-size: var(--type-' + key + '); line-height: var(--line-' + key + '); font-weight: var(--weight-' + key + '); }')
const outputs = {
  'src/design-system/tokens.css': '/* Generated from tokens.json. Run npm run tokens. */\n' + rules.join('\n\n') + '\n',
  'src/design-system/tokens.ts': '// Generated from tokens.json. Run npm run tokens.\nexport const tokens = ' + JSON.stringify(t, null, 2) + ' as const\n',
  'public/design-tokens.json': source,
}
for (const [path, content] of Object.entries(outputs)) {
  const previous = await readFile(path, 'utf8').catch(() => '')
  if (process.argv.includes('--check')) {
    if (content !== previous) throw new Error('Stale generated design tokens: ' + path)
  } else if (content !== previous) await writeFile(path, content)
}
