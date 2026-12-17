import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const IGNORE_DIRS = new Set([
  'node_modules',
  '.next',
  '.git',
  '.pytest_cache',
  '.ruff_cache',
  '__pycache__',
  '.venv',
  '.agents',
  '.claude',
  '.vercel',
  'coverage',
  'out',
  'dist',
  '.turbo',
  '.swc',
]);

const IGNORE_FILES = new Set(['.DS_Store', 'next-env.d.ts', 'tsconfig.tsbuildinfo', 'skills-lock.json']);

function shouldIgnoreDir(name, parentRel) {
  if (IGNORE_DIRS.has(name)) return true;
  if (parentRel === '.github' && name === 'prompts') return true;
  return false;
}

function walk(dir, rel, prefix, isLast, lines) {
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => {
      if (entry.isDirectory()) return !shouldIgnoreDir(entry.name, rel);
      return !IGNORE_FILES.has(entry.name);
    })
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

  entries.forEach((entry, index) => {
    const last = index === entries.length - 1;
    const childRel = rel ? `${rel}/${entry.name}` : entry.name;
    const label = entry.isDirectory() ? `${entry.name}/` : entry.name;
    lines.push(`${prefix}${last ? '└── ' : '├── '}${label}`);
    if (entry.isDirectory()) {
      walk(path.join(dir, entry.name), childRel, `${prefix}${last ? '    ' : '│   '}`, last, lines);
    }
  });
}

function buildTree() {
  const lines = [];
  const topLevel = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => {
      if (entry.isDirectory()) return !shouldIgnoreDir(entry.name, '');
      return !IGNORE_FILES.has(entry.name);
    })
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

  topLevel.forEach((entry, index) => {
    const last = index === topLevel.length - 1;
    const label = entry.isDirectory() ? `${entry.name}/` : entry.name;
    lines.push(`${last ? '└── ' : '├── '}${label}`);
    if (entry.isDirectory() && !['public'].includes(entry.name)) {
      walk(path.join(root, entry.name), entry.name, last ? '    ' : '│   ', last, lines);
    } else if (entry.isDirectory()) {
      const subdirs = fs
        .readdirSync(path.join(root, entry.name), { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => `${e.name}/`)
        .sort();
      subdirs.forEach((name, i) => {
        const subLast = i === subdirs.length - 1;
        lines.push(`${last ? '    ' : '│   '}${subLast ? '└── ' : '├── '}${name}`);
      });
    }
  });

  return lines.join('\n');
}

function listFiles(dirRel, filter = () => true) {
  const abs = path.join(root, dirRel);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  const visit = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (filter(entry.name)) out.push(path.relative(root, full).replace(/\\/g, '/'));
    }
  };
  visit(abs);
  return out.sort();
}

function buildRoutes() {
  const appDir = path.join(root, 'src', 'app');
  const routes = [];

  const visit = (dir, segments) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (entry.name === 'components') continue;
        const nextSegments = entry.name.startsWith('(') && entry.name.endsWith(')')
          ? segments
          : [...segments, entry.name];
        visit(path.join(dir, entry.name), nextSegments);
      } else if (/^(page|route)\.(ts|tsx)$/.test(entry.name)) {
        const isApi = entry.name.startsWith('route');
        const routePath = '/' + segments.join('/');
        routes.push({
          path: isApi ? `${routePath} (API)` : routePath === '/' ? '/' : routePath,
          file: path.relative(root, path.join(dir, entry.name)).replace(/\\/g, '/'),
          type: isApi ? 'API' : 'Page',
        });
      }
    }
  };
  visit(appDir, []);
  return routes.sort((a, b) => a.path.localeCompare(b.path));
}

function buildComponents() {
  const base = path.join(root, 'src', 'app', 'components');
  const groups = [];
  for (const entry of fs.readdirSync(base, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const files = listFiles(`src/app/components/${entry.name}`, (name) => /\.(tsx?|css)$/.test(name))
      .map((file) => file.replace(`src/app/components/${entry.name}/`, ''));
    groups.push({ folder: entry.name, files });
  }
  return groups;
}

function replaceAutoBlock(content, markers, body) {
  const [startMarker, endMarker] = markers;
  const start = content.indexOf(startMarker);
  const end = content.indexOf(endMarker);
  if (start === -1 || end === -1) {
    throw new Error(`Marker ${startMarker} / ${endMarker} tidak ditemukan.`);
  }
  return (
    content.slice(0, start + startMarker.length) +
    '\n' +
    body +
    '\n' +
    content.slice(end)
  );
}

const timestamp = new Date().toISOString();

const treeBody = [
  '```text',
  buildTree(),
  '```',
  '',
  `> Terakhir disinkronkan otomatis oleh \`npm run docs:sync\` pada ${timestamp}.`,
].join('\n');

const routes = buildRoutes();
const components = buildComponents();

const designBody = [
  '> Bagian ini dihasilkan otomatis oleh `npm run docs:sync` (atau `predev`/`prebuild`).',
  `> Terakhir disinkronkan: ${timestamp}.`,
  '',
  '### Struktur Komponen (`src/app/components/`)',
  '',
  '| Folder | File |',
  '| --- | --- |',
  ...components.map(
    (group) => `| \`${group.folder}/\` | ${group.files.map((f) => `\`${f}\``).join(', ')} |`
  ),
  '',
  '### Daftar Rute & API (`src/app/`)',
  '',
  '| Rute | Tipe | File |',
  '| --- | --- | --- |',
  ...routes.map((route) => `| \`${route.path}\` | ${route.type} | \`${route.file}\` |`),
  '',
  '### Modul Data (`src/data/`)',
  '',
  ...listFiles('src/data').map((file) => `- \`${file}\``),
  '',
  '### Layanan RAG (`rag-service/`)',
  '',
  ...listFiles('rag-service', (name) => /\.(py|txt|md|example)$/.test(name) || name === '.env.example')
    .filter((file) => !file.includes('__pycache__'))
    .map((file) => `- \`${file}\``),
].join('\n');

const docsDir = path.join(root, 'docs');
const structurePath = path.join(docsDir, 'project-structure.md');
const designPath = path.join(docsDir, 'design.md');

const structureContent = fs.readFileSync(structurePath, 'utf8');
fs.writeFileSync(
  structurePath,
  replaceAutoBlock(structureContent, [
    '<!-- AUTO:STRUCTURE:START -->',
    '<!-- AUTO:STRUCTURE:END -->',
  ], treeBody),
  'utf8'
);

const designContent = fs.readFileSync(designPath, 'utf8');
fs.writeFileSync(
  designPath,
  replaceAutoBlock(designContent, ['<!-- AUTO:DESIGN:START -->', '<!-- AUTO:DESIGN:END -->'], designBody),
  'utf8'
);

console.log(`docs tersinkronisasi: ${routes.length} rute, ${components.length} grup komponen.`);
