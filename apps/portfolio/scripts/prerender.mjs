import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pagePaths, projects, renderPage, siteOrigin } from '../dist-ssr/prerender.js'

const outDir = fileURLToPath(new URL('../dist/', import.meta.url))
const template = await readFile(join(outDir, 'index.html'), 'utf8')
const manifest = JSON.parse(await readFile(join(outDir, '.vite/manifest.json'), 'utf8'))
const caseStudy = manifest['src/ProjectCaseStudy.tsx']
const headMarker = '<!--portfolio-head-->'
const emptyRoot = '<div id="root"></div>'

if (!template.includes(headMarker) || !template.includes(emptyRoot)) {
  throw new Error('The built index is missing its prerender markers.')
}
if (!caseStudy?.file || !caseStudy.css?.length) {
  throw new Error('The built case study chunk or its stylesheet is missing.')
}

const caseStudyAssets = [
  ...caseStudy.css.map((file) => `<link rel="stylesheet" href="/${file}">`),
  `<link rel="modulepreload" href="/${caseStudy.file}">`,
].join('\n    ')

for (const path of pagePaths) {
  const rendered = renderPage(path)
  const rootStart = rendered.indexOf('<div id="root">')
  if (rootStart === -1) throw new Error(`No rendered root for ${path}`)

  const html = template
    .replace(headMarker, () => `${rendered.slice(0, rootStart)}${path.startsWith('/work/') ? caseStudyAssets : ''}`)
    .replace(emptyRoot, () => rendered.slice(rootStart))
  const target = join(outDir, path, 'index.html')
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, html)
}

const urls = pagePaths
  .map((path) => `  <url><loc>${new URL(path, siteOrigin).href}</loc></url>`)
  .join('\n')

await writeFile(join(outDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
)
await writeFile(join(outDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${siteOrigin}/sitemap.xml\n`,
)

const projectLinks = projects.map(({ name, path, caseStudy }) =>
  `- [${name}](${new URL(path, siteOrigin).href}): ${caseStudy.summary}`,
)
const llms = [
  '# Amarpreet Singh',
  '',
  '> The portfolio of Amarpreet Singh, a frontend engineer and designer based in Toronto, Ontario, Canada.',
  '',
  '## Portfolio',
  '',
  `- [Home](${siteOrigin}/): Selected work and the interactive portfolio.`,
  `- [About](${siteOrigin}/about/): Background, design engineering, design systems, and AI-assisted development.`,
  '',
  '## Case studies',
  '',
  ...projectLinks,
  '',
].join('\n')

// The portfolio publishes documentation, with no callable agent or MCP services.
const catalog = JSON.stringify({
  specVersion: '1.0',
  host: {
    displayName: 'Amarpreet Singh',
    documentationUrl: `${siteOrigin}/llms.txt`,
  },
  entries: [],
}, null, 2) + '\n'

const wellKnown = join(outDir, '.well-known')
await mkdir(wellKnown, { recursive: true })
await Promise.all([
  writeFile(join(outDir, 'llms.txt'), llms),
  writeFile(join(wellKnown, 'ard.json'), catalog),
  writeFile(join(wellKnown, 'ai-catalog.json'), catalog),
])
