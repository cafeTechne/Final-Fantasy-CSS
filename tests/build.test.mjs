import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const THEMES = ['ff1', 'ff4', 'ff6', 'ff7', 'ff8', 'ff9', 'ff13', 'ff15'];

describe('Final Fantasy CSS v2.0 — Build Outputs', () => {
  it('emits all expected core, theme, reset, fonts, and JS artifacts', () => {
    const expected = [
      'final-fantasy.css',
      'final-fantasy.min.css',
      'core.css',
      'core.min.css',
      'reset.css',
      'reset.min.css',
      'fonts.css',
      'ff.js',
      'ff.min.js',
      'ff.esm.js',
      'ff.d.ts',
      'ff-sfx.js',
      'ff-sfx.min.js',
      'ff-sfx.esm.js',
      ...THEMES.flatMap((t) => [`themes/${t}.css`, `themes/${t}.min.css`])
    ];

    for (const rel of expected) {
      const full = path.join(distDir, rel);
      assert.ok(fs.existsSync(full), `Expected dist/${rel} to exist`);
      assert.ok(fs.statSync(full).size > 100, `Expected dist/${rel} to be non-empty`);
    }
  });

  it('declares @layer ordering and preserves descendant :is() and calc(var(--...)) in minified CSS', () => {
    const minCss = fs.readFileSync(path.join(distDir, 'final-fantasy.min.css'), 'utf8');
    assert.ok(minCss.includes('@layer ff.tokens,ff.base,ff.components,ff.themes,ff.utilities;'));
    assert.ok(minCss.includes(') :is(h1,h2,h3,h4,h5,h6)'), 'Descendant space before :is() must be preserved');
    assert.ok(minCss.includes('calc(var(--ff-cursor-size) + 14px)'), 'Nested var(--...) inside calc() must stay intact');
    assert.ok(!minCss.includes('var( - -'), 'Must never split custom property hyphens');
    assert.ok(!minCss.includes('fonts.googleapis.com'), 'Must not embed remote Google Fonts @import in main bundle');
  });

  it('defines shared RPG components in core.css and scopes game-specific features to their own themes', () => {
    const coreCss = fs.readFileSync(path.join(distDir, 'core.css'), 'utf8');
    const ff7Css = fs.readFileSync(path.join(distDir, 'themes', 'ff7.css'), 'utf8');
    const ff8Css = fs.readFileSync(path.join(distDir, 'themes', 'ff8.css'), 'utf8');
    const ff13Css = fs.readFileSync(path.join(distDir, 'themes', 'ff13.css'), 'utf8');

    const sharedClasses = [
      '.ff-btn-primary',
      '.ff-btn-secondary',
      '.ff-btn-danger',
      '.ff-btn-ghost',
      '.ff-dialogue',
      '.ff-party-member',
      '.ff-limit-gauge',
      '.ff-cursor-memory'
    ];
    for (const cls of sharedClasses) {
      assert.ok(coreCss.includes(cls), `Expected ${cls} in dist/core.css`);
    }

    // Game-specific mechanics must live in their own theme bundles, not core.css
    assert.ok(!coreCss.includes('.ff-materia-slot'), 'Materia must not be in generic core.css');
    assert.ok(!coreCss.includes('.ff-junction-row'), 'Junction must not be in generic core.css');
    assert.ok(!coreCss.includes('.ff-badge-com'), 'Paradigm badges must not be in generic core.css');

    assert.ok(ff7Css.includes('.ff-materia-slot') && ff7Css.includes('.ff-materia-stars'), 'Materia belongs in ff7.css');
    assert.ok(ff8Css.includes('.ff-junction-row') && ff8Css.includes('.ff-junction-delta'), 'Junction belongs in ff8.css');
    assert.ok(ff13Css.includes('.ff-badge-com') && ff13Css.includes('.ff-badge-rav'), 'Paradigm badges belong in ff13.css');
  });

  it('supports both .theme-ff* and [data-ff-theme="ff*"] for all 8 themes', () => {
    for (const theme of THEMES) {
      const css = fs.readFileSync(path.join(distDir, 'themes', `${theme}.css`), 'utf8');
      assert.ok(css.includes(`.theme-${theme}`), `Missing .theme-${theme}`);
      assert.ok(css.includes(`[data-ff-theme="${theme}"]`), `Missing [data-ff-theme="${theme}"]`);
      assert.ok(css.includes('--ff-window-bg:'), `Missing --ff-window-bg token in ${theme}`);
      assert.ok(css.includes('--ff-text:'), `Missing --ff-text token in ${theme}`);
      assert.ok(css.includes('--ff-accent:'), `Missing --ff-accent token in ${theme}`);
    }
  });
});

describe('Final Fantasy CSS v2.0 — ESM JS Runtime', () => {
  it('loads cleanly in Node without DOM globals and exports full API', async () => {
    const mod = await import('../dist/ff.esm.js');
    assert.equal(mod.version, '2.0.0');
    assert.deepEqual([...mod.THEMES], THEMES);
    assert.equal(typeof mod.setTheme, 'function');
    assert.equal(typeof mod.setWindowColors, 'function');
    assert.equal(typeof mod.showModal, 'function');
    assert.equal(typeof mod.hideModal, 'function');
    assert.equal(typeof mod.showToast, 'function');
    assert.equal(typeof mod.setATB, 'function');
    // Calling DOM methods safely no-ops without crashing in SSR/Node
    assert.equal(mod.setTheme('ff7'), null);
    assert.equal(mod.showToast('<script>alert(1)</script>'), null);
  });

  it('loads optional SFX module safely in Node and defaults to disabled', async () => {
    const sfx = await import('../dist/ff-sfx.esm.js');
    assert.equal(sfx.isEnabled(), false);
    assert.equal(sfx.play('confirm'), false);
    assert.equal(sfx.setVolume(0.25), 0.25);
    assert.equal(sfx.setVolume(99), 1);
    assert.equal(sfx.setVolume(-5), 0);
  });
});
