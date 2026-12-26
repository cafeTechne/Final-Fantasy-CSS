# Changelog

All notable changes to Final Fantasy CSS are documented here.
This project follows [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-26

### Breaking Changes
- **Scoped base styles & CSS `@layer` cascade**: Global resets (`html, body`, `h1–h6`, `img`, `.container`) are no longer applied by default. Scope themes via `.theme-ff*`, `[data-ff-theme="ff*"]`, or `.ff-root`, or opt into `dist/reset.min.css` for full-page apps.
- **Prefixed utilities**: Unprefixed Bootstrap-style grid/utility classes (`.row`, `.col-*`, `.d-flex`, `.m-0`) have been replaced with modern `.ff-*` prefixed CSS Grid/Flexbox utilities (`.ff-container`, `.ff-grid`, `.ff-flex`, `.ff-stack`, etc.) to prevent host-app collisions.
- **Decoupled Google Fonts**: Removed render-blocking `@import` from `dist/final-fantasy.css` and removed the unlicensed Fonts2u `FF6/fonts/` kit. Use `dist/fonts.css` or per-theme `<link>` tags for SIL OFL fonts.
- **Native `<dialog>` modals & clean JS API**: Encapsulated JS helpers under `window.FinalFantasyCSS` / ESM exports (`dist/ff.esm.js`) and separated demo-only code into `demo/demo.js`.

### Added
- Unified semantic `--ff-*` design token system across all 28 components and 8 themes.
- Modular per-theme builds (`dist/core.min.css` + `dist/themes/ff*.min.css`) alongside `dist/final-fantasy.min.css`.
- Authentic theme upgrades across all 8 eras:
  - **FF I**: Classic solid NES royal blue (`#0000BC`) windows, stepped 8-bit white pixel borders, white pixel typography, and inline SVG pixel glove cursor.
  - **FF IV**: Beveled SNES silver frame, cobalt-to-midnight blue gradient, customizable RGB tint.
  - **FF VI**: Chamfered metallic frame + Config window pattern presets (`.ff-pattern-marble`, `.ff-pattern-wood`, `.ff-pattern-slate`).
  - **FF VII**: Authentic 4-corner customizable RGB gradient (`--ff7-tl/tr/bl/br`), silver double-bevel frame, condensed PS1 typography, zero-shift inline SVG gloved hand cursor, `.ff-cursor-memory` ghost cursor, authentic blue HP / teal MP / rainbow Limit bars.
  - **FF VIII**: Authentic SeeD gunmetal/silver-grey UI with amber/gold highlights and subtle scanlines (replacing inaccurate Matrix neon green).
  - **FF IX**: Fixed ornate gold corner frames via inline SVG, Stone Grey default + `.theme-ff9-blue` Blue variant, Cinzel + Crimson Pro typography.
  - **FF XIII**: Luminous Cocoon frosted-glass chamfered panels, full light-theme token contrast across all components, Paradigm Role badge colors, Chain/Stagger gauge.
  - **FF XV**: Minimalist obsidian glass with `backdrop-filter: blur()`, hairline silver borders, royal ice-blue accents, legible medium typography.
- New game-specific components: **Dialogue Box** (`ff-dialogue`), **Party Status Card** (`ff-party`), and **Limit Break / Trance / Stagger Gauge** (`ff-limit`).
- Upgraded **Battle Menu** (controllable `--ff-atb` gauge + keyboard navigation), **Materia Slots** (linked pairs + 5 authentic colors + mastery star pips), and **Junction Panel** (stock counts + stat deltas).
- Optional Web Audio API retro menu SFX module (`dist/ff-sfx.js` / `dist/ff-sfx.esm.js`).
- TypeScript definitions (`dist/ff.d.ts`), zero-dependency Node build/lint/test scripts, GitHub Actions CI, and unified standalone interactive documentation & playground (`index.html`).

### Fixed
- Eliminated duplicated CSS blocks across `ff1`, `ff4`, `ff6`, `ff9`, `ff13`, and `core.css`.
- Fixed `showToast()` XSS vulnerability by switching from `innerHTML` to safe DOM node creation (`textContent`).
- Fixed `hideModal()` hanging when `prefers-reduced-motion: reduce` is enabled.
- Fixed FF7 popover `!important` positioning override and hover layout-shifting `padding-left: 45px !important`.
- Fixed invalid percentage `box-shadow` in FF9 corner decorations.
- Defined missing `.ff-btn-primary` (plus secondary, danger, ghost, and size modifiers).
- Added cross-browser Firefox `::-moz-range-*` slider styling across all 8 themes.
- Full keyboard accessibility, ARIA sync, `:focus-visible`, and `prefers-reduced-motion` support.
