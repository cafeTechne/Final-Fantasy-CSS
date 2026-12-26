#!/usr/bin/env node
/**
 * Final Fantasy CSS v2.0 — Static CSS & JS Linter (Zero-Dependency)
 * Guards against regressions identified in the v2.0 audit:
 *  - Balanced braces across all CSS files
 *  - No invalid percentage box-shadow offsets (e.g., calc(100% + ...))
 *  - No duplicated theme selector declarations inside a theme file
 *  - No render-blocking remote @import inside dist/final-fantasy*.css or dist/core*.css
 *  - Cross-browser Firefox ::-moz-range-* whenever ::-webkit-slider-* is customized
 *  - No innerHTML XSS sinks inside library JS (js/*.js)
 *  - No hardcoded demo selectors inside library JS (js/ff.js)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const errors = [];

function walk(dir, ext) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full, ext));
    } else if (entry.name.endsWith(ext)) {
      results.push(full);
    }
  }
  return results;
}

function checkCssFiles() {
  const cssFiles = [...walk(path.join(rootDir, 'css'), '.css'), ...walk(path.join(rootDir, 'dist'), '.css')];

  for (const file of cssFiles) {
    const rel = path.relative(rootDir, file);
    const content = fs.readFileSync(file, 'utf8');

    // 1. Balanced braces
    const opens = (content.match(/\{/g) || []).length;
    const closes = (content.match(/\}/g) || []).length;
    if (opens !== closes) {
      errors.push(`${rel}: Unbalanced braces (${opens} '{' vs ${closes} '}')`);
    }

    // 2. Invalid percentage in box-shadow
    if (/box-shadow\s*:[^;{}]*\b100%/.test(content)) {
      errors.push(`${rel}: Invalid percentage offset in box-shadow`);
    }

    // 3. Cross-browser range slider parity
    if (content.includes('::-webkit-slider-thumb') && !content.includes('::-moz-range-thumb')) {
      errors.push(`${rel}: Styles ::-webkit-slider-thumb without ::-moz-range-thumb (breaks Firefox)`);
    }

    // 4. Remote @import forbidden in core/full bundles
    if ((rel === 'dist/final-fantasy.css' || rel === 'dist/final-fantasy.min.css' || rel === 'dist/core.css' || rel === 'dist/core.min.css') &&
        /@import\s+url\(['"]?https?:\/\//.test(content)) {
      errors.push(`${rel}: Must not embed render-blocking remote @import URLs`);
    }

    // 5. No duplicate main theme token block inside css/themes/*.css
    if (rel.startsWith('css/themes/')) {
      const themeName = path.basename(rel, '.css');
      const tokenBlocks = content.match(new RegExp(`\\.theme-${themeName}\\s*,\\s*\\[data-ff-theme="${themeName}"\\]\\s*\\{`, 'g')) || [];
      if (tokenBlocks.length !== 1) {
        errors.push(`${rel}: Expected exactly 1 primary theme token block for ${themeName}, found ${tokenBlocks.length}`);
      }
    }
  }
}

function checkJsFiles() {
  const jsFiles = walk(path.join(rootDir, 'js'), '.js');

  for (const file of jsFiles) {
    const rel = path.relative(rootDir, file);
    const content = fs.readFileSync(file, 'utf8');

    // 1. No innerHTML / outerHTML / document.write XSS sinks
    if (/\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/.test(content)) {
      errors.push(`${rel}: Disallowed HTML injection sink detected (use safe DOM creation / textContent)`);
    }

    // 2. Library runtime must stay free of showcase/demo IDs
    if (rel === 'js/ff.js') {
      const forbiddenDemoRefs = ['partyMembers', 'materia-section', 'junction-section', 'char-name', 'mainNav', 'navToggle'];
      for (const ref of forbiddenDemoRefs) {
        if (content.includes(ref)) {
          errors.push(`${rel}: Contains demo-specific identifier "${ref}"`);
        }
      }
    }
  }
}

checkCssFiles();
checkJsFiles();

if (errors.length > 0) {
  console.error('Lint failed with errors:\n');
  for (const err of errors) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
}

console.log('✓ All CSS & JS lint checks passed.');
