// J&E OS vault file server — local-only bridge between the app and vault/.
// Reads/writes markdown frontmatter and the weekly metrics JSONs. No external
// network calls, no telemetry; binds to localhost only.
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const VAULT = path.resolve(__dirname, '..', 'vault')
const PORT = 5179

const app = express()
app.use(express.json({ limit: '4mb' }))

// Every path from the client is re-resolved and must stay inside the vault.
function safePath(rel) {
  const abs = path.resolve(VAULT, rel)
  if (!abs.startsWith(VAULT + path.sep) && abs !== VAULT) throw new Error('path outside vault')
  return abs
}

// YAML parses bare dates into Date objects; the app (and the vault) want
// plain YYYY-MM-DD strings everywhere.
function normalizeDates(v) {
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  if (Array.isArray(v)) return v.map(normalizeDates)
  if (v && typeof v === 'object')
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, normalizeDates(x)]))
  return v
}

const readJson = (rel) => JSON.parse(fs.readFileSync(safePath(rel), 'utf8'))
const writeJson = (rel, data) =>
  fs.writeFileSync(safePath(rel), JSON.stringify(data, null, 2) + '\n')

function listNotes(dirRel) {
  const dir = safePath(dirRel)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const raw = fs.readFileSync(path.join(dir, f), 'utf8')
      const { data, content } = matter(raw)
      return { file: path.join(dirRel, f), name: f.replace(/\.md$/, ''), frontmatter: normalizeDates(data), content }
    })
}

// Merge new frontmatter into a note, preserving its body.
function updateFrontmatter(rel, patch) {
  const abs = safePath(rel)
  const raw = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '---\n---\n'
  const { data, content } = matter(raw)
  const merged = normalizeDates({ ...data, ...patch, last_updated: new Date() })
  fs.writeFileSync(abs, matter.stringify(content, merged))
  return merged
}

const ok = (res, fn) => {
  try {
    res.json(fn())
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) })
  }
}

app.get('/api/config', (req, res) => ok(res, () => readJson('data/config.json')))

app.get('/api/alerts', (req, res) =>
  ok(res, () => (fs.existsSync(safePath('data/alerts.json')) ? readJson('data/alerts.json') : null))
)

app.get('/api/metrics', (req, res) =>
  ok(res, () => {
    const dir = safePath('data/metrics')
    return fs
      .readdirSync(dir)
      .filter((f) => /^metrics-\d{4}-W\d{2}\.json$/.test(f))
      .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
      .sort((a, b) => (a.week < b.week ? -1 : 1))
  })
)

app.put('/api/metrics/:week', (req, res) =>
  ok(res, () => {
    if (!/^\d{4}-W\d{2}$/.test(req.params.week)) throw new Error('bad week id')
    writeJson(`data/metrics/metrics-${req.params.week}.json`, req.body)
    return { saved: req.params.week }
  })
)

app.post('/api/metrics/:week/off-platform', (req, res) =>
  ok(res, () => {
    const week = req.params.week
    if (!/^\d{4}-W\d{2}$/.test(week)) throw new Error('bad week id')
    const rel = `data/metrics/metrics-${week}.json`
    const doc = fs.existsSync(safePath(rel))
      ? readJson(rel)
      : { week, platforms: {}, off_platform: [] }
    doc.off_platform = doc.off_platform || []
    doc.off_platform.push(req.body)
    writeJson(rel, doc)
    return doc
  })
)

app.get('/api/accounts', (req, res) => ok(res, () => listNotes('03-Areas/Accounts')))

app.put('/api/accounts/:name', (req, res) =>
  ok(res, () => {
    if (!/^[A-Za-z0-9-]+$/.test(req.params.name)) throw new Error('bad account name')
    return updateFrontmatter(`03-Areas/Accounts/${req.params.name}.md`, req.body)
  })
)

app.get('/api/fans', (req, res) =>
  ok(res, () => listNotes('03-Areas/Fans-CRM').filter((n) => n.frontmatter.type === 'fan'))
)

app.post('/api/fans', (req, res) =>
  ok(res, () => {
    const { alias } = req.body
    if (!alias || !/^[A-Za-z0-9_-]+$/.test(alias)) throw new Error('alias required (letters/numbers only)')
    const rel = `03-Areas/Fans-CRM/${alias}.md`
    if (fs.existsSync(safePath(rel))) throw new Error('fan note already exists')
    const fm = { type: 'fan', status: 'active', total_spend_gbp: 0, ...req.body }
    fs.writeFileSync(
      safePath(rel),
      matter.stringify(`\n# ${alias}\n\n## What they buy\n\n## Running details\n\n## Boundaries\n\n## History\n`, fm)
    )
    return fm
  })
)

app.put('/api/fans/:alias', (req, res) =>
  ok(res, () => {
    if (!/^[A-Za-z0-9_-]+$/.test(req.params.alias)) throw new Error('bad alias')
    return updateFrontmatter(`03-Areas/Fans-CRM/${req.params.alias}.md`, req.body)
  })
)

// Generic note listing/frontmatter update for the team pages, restricted to
// the two team areas so the app can't write anywhere else by accident.
const TEAM_DIRS = ['03-Areas/Marketing', '03-Areas/Content']
app.get('/api/notes', (req, res) =>
  ok(res, () => {
    const dir = String(req.query.dir || '')
    if (!TEAM_DIRS.includes(dir)) throw new Error('dir not allowed')
    return listNotes(dir)
  })
)

app.put('/api/frontmatter', (req, res) =>
  ok(res, () => {
    const { file, patch } = req.body
    if (!TEAM_DIRS.some((d) => String(file).startsWith(d + '/')) || !String(file).endsWith('.md'))
      throw new Error('file not allowed')
    return updateFrontmatter(file, patch)
  })
)

// Raw CSV audit-trail drop (client parses; server just archives the file).
app.post('/api/imports', (req, res) =>
  ok(res, () => {
    const { filename, content } = req.body
    if (!/^[A-Za-z0-9._ -]+\.csv$/i.test(String(filename))) throw new Error('csv filename required')
    fs.writeFileSync(safePath(`data/imports/${filename}`), String(content))
    return { saved: `data/imports/${filename}` }
  })
)

app.listen(PORT, '127.0.0.1', () => {
  console.log(`J&E OS vault server → http://127.0.0.1:${PORT} (vault: ${VAULT})`)
})
