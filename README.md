# Final Fantasy CSS

[![Live Demo](https://img.shields.io/badge/demo-live-blue.svg)](https://cafetechne.github.io/Final-Fantasy-CSS/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#quick-start)
[![Contributions Welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg)](CONTRIBUTING.md)

An authentic, accessible, **zero-dependency** Final Fantasy UI component library for the web covering **FF I, FF IV, FF VI, FF VII, FF VIII, FF IX, FF XIII, and FF XV**.

Built with modern CSS `@layer` cascade control, semantic `--ff-*` design tokens, modular per-theme builds (2–3 KB each), cross-browser controls, and keyboard-accessible progressive enhancement — safe to drop into any plain HTML, React, Vue, or Next.js application without colliding with Bootstrap or Tailwind.

---

## Highlights (v2.0)

- **8 Authentic Eras + Game-Specific Mechanics**:
  - **FF I**: Classic solid NES royal blue (`#0000BC`) windows, stepped 8-bit white pixel borders, white pixel typography, and turn-based commands.
  - **FF IV**: 16-bit SNES double silver bevel over cobalt-to-midnight gradient, customizable RGB tint.
  - **FF VI**: Metallic chamfered border + Config window pattern presets (`.ff-pattern-marble`, `.ff-pattern-wood`, `.ff-pattern-slate`).
  - **FF VII**: Authentic **4-corner customizable PS1 RGB gradient** (`--ff7-tl`, `--ff7-tr`, `--ff7-bl`, `--ff7-br`), metallic bevel, condensed PS1 typography, zero-shift inline SVG gloved hand cursor, `.ff-cursor-memory` ghost cursor, blue HP / teal MP / rainbow Limit bars, and **FF7-exclusive Materia Slots** bundled in `ff7.min.css`.
  - **FF VIII**: Authentic SeeD brushed gunmetal & silver-grey panels, subtle scanline overlay, pale gold highlights, amber gauges, and **FF8-exclusive Junction Display** bundled in `ff8.min.css`.
  - **FF IX**: Ornate SVG gold corner rivets, Stone Grey default + `.theme-ff9-blue` Classic Blue variant, `Cinzel` + `Crimson Pro` typography.
  - **FF XIII**: Luminous Cocoon frosted-glass light theme with WCAG AA contrast across every component, Chain/Stagger gauge, and **FF13-exclusive Paradigm Role badges** bundled in `ff13.min.css`.
  - **FF XV**: Minimalist Lucian obsidian glass (`backdrop-filter: blur`), fine 1px silver hairlines, and royal ice-blue accents.
- **28 Accessible Components**: Standard UI (Windows, Navbar, Buttons, Cards, Tabs, Accordions, Modals via native `<dialog>`, Dropdowns, Popovers, Tooltips, Toasts, Alerts, Responsive Tables, Forms, Badges, Chips, Avatars, Pagination, Spinners) + signature RPG UI (**Battle Menu & Controllable ATB**, **Dialogue Box**, **Party Status Roster**, **Materia Slots with Mastery Stars**, **Junction Panel**, **Limit Break / Trance / Stagger Gauge**).
- **Host-App Safe**: Scoped inside `@layer ff.tokens, ff.base, ff.components, ff.themes, ff.utilities;`. All utilities are prefixed with `ff-`.
- **Optional Web Audio Retro SFX**: Tiny opt-in `dist/ff-sfx.min.js` synthesizing authentic menu chimes with zero audio assets.

---

## Showcase

**[Try the Live Interactive Playground →](https://cafetechne.github.io/Final-Fantasy-CSS/)** (or open `index.html` directly in your browser — works offline via `file://`!).

### All 8 Themes (Click Any Theme to Preview Live)

| [**Final Fantasy VII**](https://cafetechne.github.io/Final-Fantasy-CSS/?theme=ff7) | [**Final Fantasy I**](https://cafetechne.github.io/Final-Fantasy-CSS/?theme=ff1) |
| :---: | :---: |
| ![Final Fantasy VII Theme](screenshots/ff7.png) | ![Final Fantasy I Theme](screenshots/ff1.png) |

| [**Final Fantasy IV**](https://cafetechne.github.io/Final-Fantasy-CSS/?theme=ff4) | [**Final Fantasy VI**](https://cafetechne.github.io/Final-Fantasy-CSS/?theme=ff6) |
| :---: | :---: |
| ![Final Fantasy IV Theme](screenshots/ff4.png) | ![Final Fantasy VI Theme](screenshots/ff6.png) |

| [**Final Fantasy VIII**](https://cafetechne.github.io/Final-Fantasy-CSS/?theme=ff8) | [**Final Fantasy IX**](https://cafetechne.github.io/Final-Fantasy-CSS/?theme=ff9) |
| :---: | :---: |
| ![Final Fantasy VIII Theme](screenshots/ff8.png) | ![Final Fantasy IX Theme](screenshots/ff9.png) |

| [**Final Fantasy XIII**](https://cafetechne.github.io/Final-Fantasy-CSS/?theme=ff13) | [**Final Fantasy XV**](https://cafetechne.github.io/Final-Fantasy-CSS/?theme=ff15) |
| :---: | :---: |
| ![Final Fantasy XIII Theme](screenshots/ff13.png) | ![Final Fantasy XV Theme](screenshots/ff15.png) |

### Signature RPG Components, Core UI & Mobile

<details open>
<summary><strong>FF VII Signature RPG Components (Battle Menu &amp; Gloved Cursor, Materia Slots)</strong></summary>

![FF VII Signature RPG Components](screenshots/ff7_rpg.png)

</details>

<details>
<summary><strong>Core Components (Buttons, Spinners, Tabs, Accordion, Dropdowns, Chips, Alerts)</strong></summary>

![Core Components](screenshots/ff7_components.png)

</details>

<details>
<summary><strong>Mobile-First Responsive View</strong></summary>

<p align="center">
  <img src="screenshots/mobile_ff7.png" alt="Mobile FF7 View" width="360">
</p>

</details>

---

## Quick Start

### Option 1: Modular (Recommended — Load Only the Theme You Need)

```html
<!-- Optional SIL OFL Google Fonts -->
<link rel="stylesheet" href="dist/fonts.css">

<!-- Optional full-page dark/light canvas reset -->
<link rel="stylesheet" href="dist/reset.min.css">

<!-- Core + Single Theme (~51 KB total, or ~3 KB per additional theme) -->
<link rel="stylesheet" href="dist/core.min.css">
<link rel="stylesheet" href="dist/themes/ff7.min.css">

<!-- Optional accessible JS runtime (and optional Web Audio SFX) -->
<script src="dist/ff.min.js"></script>
<script src="dist/ff-sfx.min.js"></script>
```

### Option 2: Full Bundle (All 8 Themes Included)

```html
<link rel="stylesheet" href="dist/final-fantasy.min.css">
<script src="dist/ff.min.js"></script>
```

### Option 3: Scoped Drop-In Inside Any App (React / Vue / Tailwind / Bootstrap)

Apply `data-ff-theme` (or `.theme-ff*`) to any container — host page styles remain untouched:

```html
<section data-ff-theme="ff7" class="ff-window">
  <div class="ff-window-content">
    <div class="ff-window-header">
      <h2 class="ff-window-title">Cloud</h2>
      <span class="ff-badge ff-badge-accent">LV 99</span>
    </div>
    <p>Ready for Midgar.</p>
    <button class="ff-btn ff-btn-primary">Confirm</button>
  </div>
</section>
```

---

## Theming & Customization

| Theme | Attribute | Legacy Class | Game-Specific Features &amp; Variants |
| :--- | :--- | :--- | :--- |
| Final Fantasy I | `data-ff-theme="ff1"` | `.theme-ff1` | Solid NES blue (`#0000BC`), stepped white pixel borders |
| Final Fantasy IV | `data-ff-theme="ff4"` | `.theme-ff4` | Customizable gradient: `--ff4-bg-top`, `--ff4-bg-bot` |
| Final Fantasy VI | `data-ff-theme="ff6"` | `.theme-ff6` | `.ff-pattern-marble`, `.ff-pattern-wood`, `.ff-pattern-slate` |
| Final Fantasy VII | `data-ff-theme="ff7"` | `.theme-ff7` | 4-corner `--ff7-tl/tr/bl/br`, **Materia Slots** (`ff-materia-*`) |
| Final Fantasy VIII | `data-ff-theme="ff8"` | `.theme-ff8` | **Junction Display** (`ff-junction-*`) |
| Final Fantasy IX | `data-ff-theme="ff9"` | `.theme-ff9` | `data-ff-variant="blue"` / `.theme-ff9-blue` |
| Final Fantasy XIII | `data-ff-theme="ff13"` | `.theme-ff13` | **Paradigm Role badges** (`.ff-badge-com` … `.ff-badge-med`) |
| Final Fantasy XV | `data-ff-theme="ff15"` | `.theme-ff15` | Minimalist obsidian glass + royal ice-blue accents |

---

## Component Snippets

### Native `<dialog>` Modal

```html
<button class="ff-btn ff-btn-primary" data-action="show-modal" data-modal="save-modal">
  Save Game
</button>

<dialog id="save-modal" class="ff-modal" aria-labelledby="save-title">
  <div class="ff-modal-surface">
    <div class="ff-modal-header">
      <h3 id="save-title">Save Game?</h3>
      <button class="ff-close-btn" data-action="hide-modal" data-modal="save-modal" aria-label="Close">&times;</button>
    </div>
    <div class="ff-modal-body">Overwrite Memory Card Slot 1?</div>
    <div class="ff-modal-footer">
      <button class="ff-btn" data-action="hide-modal" data-modal="save-modal">Cancel</button>
      <button class="ff-btn ff-btn-primary" data-action="hide-modal" data-modal="save-modal">Confirm</button>
    </div>
  </div>
</dialog>
```

### RPG Dialogue Box

```html
<div class="ff-window">
  <div class="ff-window-content">
    <div class="ff-dialogue">
      <div class="ff-dialogue-portrait">CL</div>
      <div class="ff-dialogue-body">
        <div class="ff-dialogue-speaker">Cloud</div>
        <p class="ff-dialogue-text">Let's mosey.</p>
      </div>
      <span class="ff-dialogue-next" aria-hidden="true">▼</span>
    </div>
  </div>
</div>
```

---

## JavaScript API

`dist/ff.min.js` exposes `window.FinalFantasyCSS` (and `dist/ff.esm.js` provides ES module exports with TypeScript types in `dist/ff.d.ts`):

```js
FinalFantasyCSS.setTheme('ff7', { persist: true });
FinalFantasyCSS.setWindowColors({ tl: '#0c7c68', tr: '#064844', bl: '#042c30', br: '#021218' });
FinalFantasyCSS.showModal('save-modal');
FinalFantasyCSS.showToast('Saved to Slot 1!', { title: 'Memory Card', variant: 'success' });
FinalFantasyCSS.setATB('#battle-atb', 100);

// Optional Web Audio retro chimes (off by default)
FinalFantasySFX.enable();
FinalFantasySFX.play('confirm');
```

---

## Development & Contributing

Requires **Node.js >= 18** (zero `npm install` needed):

```bash
npm run build   # Generate all dist/ CSS, JS, ESM, and minified bundles
npm run lint    # Run CSS & JS static checks (braces, Firefox parity, XSS sinks)
npm test        # Run automated Node test suite
npm run check   # Run build + lint + test together
npm run dev     # Serve locally on http://localhost:8000
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/USAGE.md](docs/USAGE.md) for guidelines and design token reference.

## License & Disclaimer

Released under the [MIT License](LICENSE). Fonts referenced in `dist/fonts.css` are open-licensed (SIL OFL) via Google Fonts.

*Final Fantasy and all related trademarks are the intellectual property of Square Enix Co., Ltd. This is an independent, fan-made open-source project and is not affiliated with Square Enix.*
