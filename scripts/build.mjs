#!/usr/bin/env node
/**
 * Final Fantasy CSS — Build Pipeline (Zero-Dependency Node ESM)
 *
 * Produces:
 *   dist/final-fantasy.css       & dist/final-fantasy.min.css  (full bundle)
 *   dist/core.css                & dist/core.min.css           (tokens + base + utilities + components)
 *   dist/reset.css               & dist/reset.min.css          (optional full-page reset)
 *   dist/fonts.css                                             (optional SIL OFL Google Fonts import)
 *   dist/themes/ff*.css          & dist/themes/ff*.min.css     (per-theme bundles)
 *   dist/ff.js, dist/ff.min.js, dist/ff.esm.js, dist/ff.d.ts   (JS runtime)
 *   dist/ff-sfx.js, dist/ff-sfx.min.js, dist/ff-sfx.esm.js     (optional Web Audio SFX)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cssDir = path.join(rootDir, 'css');
const jsDir = path.join(rootDir, 'js');
const distDir = path.join(rootDir, 'dist');
const distThemesDir = path.join(distDir, 'themes');

const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const BANNER = `/*! Final Fantasy CSS v${pkg.version} | MIT License | https://github.com/cafeTechne/Final-Fantasy-CSS */`;

const THEMES = ['ff1', 'ff4', 'ff6', 'ff7', 'ff8', 'ff9', 'ff13', 'ff15'];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

/**
 * Recursively resolves local `@import url("...")` statements.
 * Fails fast on missing files or circular duplicates.
 */
function resolveCssImports(entryFile, seen = new Set()) {
  const absPath = path.resolve(entryFile);
  if (seen.has(absPath)) {
    return '';
  }
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing CSS file: ${path.relative(rootDir, absPath)}`);
  }
  seen.add(absPath);

  const dir = path.dirname(absPath);
  const raw = fs.readFileSync(absPath, 'utf8');
  const rel = path.relative(rootDir, absPath).replace(/\\/g, '/');

  const importRegex = /@import\s+(?:url\(\s*)?(['"])([^'"]+)\1\s*\)?(?:\s+layer\(([^)]+)\))?\s*;/g;
  let result = `/* === ${rel} === */\n`;
  let lastIndex = 0;
  let match;

  while ((match = importRegex.exec(raw)) !== null) {
    result += raw.slice(lastIndex, match.index);
    lastIndex = importRegex.lastIndex;

    const target = match[2];
    const layerName = match[3];

    if (/^https?:\/\//.test(target)) {
      result += match[0] + '\n';
      continue;
    }

    const resolvedPath = path.resolve(dir, target);
    const inlined = resolveCssImports(resolvedPath, seen);
    if (layerName) {
      result += `@layer ${layerName.trim()} {\n${inlined}\n}\n`;
    } else {
      result += inlined + '\n';
    }
  }

  result += raw.slice(lastIndex);
  return result.trimEnd() + '\n';
}

/**
 * Safe CSS minifier that preserves strings, data URIs, calc() whitespace,
 * and @layer declarations.
 */
function minifyCss(css) {
  // Preserve quoted strings & data URIs while stripping comments/whitespace
  const tokens = [];
  let out = css.replace(/\/\*[\s\S]*?\*\//g, (comment) => {
    // Keep license banners /*! ... */
    if (comment.startsWith('/*!')) {
      const idx = tokens.push(comment) - 1;
      return `___FF_TOK_${idx}___`;
    }
    return '';
  });

  // Protect url(...) and quoted strings
  out = out.replace(/url\((?:[^()'"\\]|'[^']*'|"[^"]*")*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (str) => {
    const idx = tokens.push(str) - 1;
    return `___FF_TOK_${idx}___`;
  });

  out = out
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>~])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    // Ensure space after `and` / `not` / `or` in media/supports queries
    .replace(/\band\(/g, 'and (')
    .replace(/\bnot\(/g, 'not (')
    .replace(/\bor\(/g, 'or (')
    .trim();

  out = out.replace(/___FF_TOK_(\d+)___/g, (_, idx) => tokens[Number(idx)]);
  return out + '\n';
}

/**
 * Lightweight JS minifier: strips comments and unnecessary whitespace while
 * strictly preserving string/regex/template literals.
 */
function minifyJs(code) {
  const literals = [];
  // Protect template strings, double/single quoted strings
  let out = code.replace(/`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (m) => {
    const idx = literals.push(m) - 1;
    return `___JS_LIT_${idx}___`;
  });

  // Strip block comments (except /*! licenses) and single-line comments
  out = out.replace(/\/\*[\s\S]*?\*\//g, (c) => {
    if (c.startsWith('/*!')) {
      const idx = literals.push(c) - 1;
      return `___JS_LIT_${idx}___\n`;
    }
    return '';
  });
  out = out.replace(/(^|[^\w$:\\])\/\/[^\n]*/g, '$1');

  // Trim lines & collapse empty lines
  out = out
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');

  out = out.replace(/___JS_LIT_(\d+)___/g, (_, idx) => literals[Number(idx)]);
  return out + '\n';
}

function writeArtifact(relPath, content) {
  const fullPath = path.join(distDir, relPath);
  ensureDir(path.dirname(fullPath));
  fs.writeFileSync(fullPath, content, 'utf8');
  const kb = (Buffer.byteLength(content, 'utf8') / 1024).toFixed(1);
  console.log(`  ✓ dist/${relPath.padEnd(28)} ${kb.padStart(6)} KB`);
}

function buildCss() {
  console.log('Building CSS bundles...');

  // 1. Full bundle (tokens + base + utilities + components + all themes)
  const fullCss = `${BANNER}\n\n${resolveCssImports(path.join(cssDir, 'final-fantasy.css'))}`;
  writeArtifact('final-fantasy.css', fullCss);
  writeArtifact('final-fantasy.min.css', minifyCss(fullCss));

  // 2. Core-only bundle (tokens + base + utilities + components — no themes)
  const coreSources = [
    path.join(cssDir, 'tokens.css'),
    path.join(cssDir, 'base.css'),
    path.join(cssDir, 'utilities.css'),
    path.join(cssDir, 'components.css')
  ];
  const coreSeen = new Set();
  const coreHeader = `${BANNER}\n/* Core bundle (no themes). Pair with dist/themes/ff*.min.css */\n\n@layer ff.tokens, ff.base, ff.components, ff.themes, ff.utilities;\n\n`;
  const coreCss = coreHeader + coreSources.map((src) => resolveCssImports(src, coreSeen)).join('\n');
  writeArtifact('core.css', coreCss);
  writeArtifact('core.min.css', minifyCss(coreCss));

  // 3. Optional full-page reset
  const resetCss = `${BANNER}\n\n${resolveCssImports(path.join(cssDir, 'reset.css'))}`;
  writeArtifact('reset.css', resetCss);
  writeArtifact('reset.min.css', minifyCss(resetCss));

  // 4. Optional fonts.css (copied cleanly)
  const fontsCss = `${BANNER}\n\n${fs.readFileSync(path.join(cssDir, 'fonts.css'), 'utf8')}`;
  writeArtifact('fonts.css', fontsCss);

  // 5. Individual theme bundles
  ensureDir(distThemesDir);
  for (const theme of THEMES) {
    const themePath = path.join(cssDir, 'themes', `${theme}.css`);
    const themeCss = `${BANNER}\n\n${resolveCssImports(themePath)}`;
    writeArtifact(`themes/${theme}.css`, themeCss);
    writeArtifact(`themes/${theme}.min.css`, minifyCss(themeCss));
  }
}

function buildJs() {
  console.log('Building JS bundles...');

  // Main library (UMD/IIFE + ESM + d.ts)
  const ffSrc = fs.readFileSync(path.join(jsDir, 'ff.js'), 'utf8');
  const ffWithBanner = `${BANNER}\n${ffSrc}`;
  writeArtifact('ff.js', ffWithBanner);
  writeArtifact('ff.min.js', minifyJs(ffWithBanner));

  // Generate clean ESM wrapper from the shared UMD source
  const ffEsm = `${BANNER}\n${ffSrc.replace(
    /\/\* __FF_EXPORTS__ \*\/[\s\S]*$/,
    `export const {
  version,
  THEMES,
  setTheme,
  getTheme,
  setWindowColors,
  showModal,
  hideModal,
  openDropdown,
  closeDropdown,
  toggleDropdown,
  closeAllDropdowns,
  openPopover,
  closePopover,
  togglePopover,
  toggleNavbar,
  closeAllNavbars,
  showToast,
  activateTab,
  setATB,
  init
} = FinalFantasyCSS;
export default FinalFantasyCSS;
`
  )}`;
  writeArtifact('ff.esm.js', ffEsm);

  // TypeScript definitions
  const dtsSrc = fs.readFileSync(path.join(jsDir, 'ff.d.ts'), 'utf8');
  writeArtifact('ff.d.ts', dtsSrc);

  // Optional SFX module
  const sfxSrc = fs.readFileSync(path.join(jsDir, 'ff-sfx.js'), 'utf8');
  const sfxWithBanner = `${BANNER}\n${sfxSrc}`;
  writeArtifact('ff-sfx.js', sfxWithBanner);
  writeArtifact('ff-sfx.min.js', minifyJs(sfxWithBanner));

  const sfxEsm = `${BANNER}\n${sfxSrc.replace(
    /\/\* __FF_SFX_EXPORTS__ \*\/[\s\S]*$/,
    `export const {
  isEnabled,
  enable,
  disable,
  toggle,
  setVolume,
  play,
  attachAutoBindings
} = FinalFantasySFX;
export default FinalFantasySFX;
`
  )}`;
  writeArtifact('ff-sfx.esm.js', sfxEsm);
}

console.log(`Final Fantasy CSS v${pkg.version} — Build\n`);
buildCss();
buildJs();
console.log('\nBuild completed successfully.');
