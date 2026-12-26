# Usage Guide & Design Token Reference

## 1. Installation & Delivery

### Direct HTML (Modular — Recommended)

```html
<!-- Optional SIL OFL Google Fonts -->
<link rel="stylesheet" href="dist/fonts.css">

<!-- Optional full-page reset -->
<link rel="stylesheet" href="dist/reset.min.css">

<!-- Core styles + one or more themes -->
<link rel="stylesheet" href="dist/core.min.css">
<link rel="stylesheet" href="dist/themes/ff7.min.css">

<!-- Optional JS runtime -->
<script src="dist/ff.min.js"></script>
```

### Direct HTML (All 8 Themes)

```html
<link rel="stylesheet" href="dist/final-fantasy.min.css">
<script src="dist/ff.min.js"></script>
```

### ES Modules / Bundlers

```js
import 'final-fantasy-css/css/core';
import 'final-fantasy-css/themes/ff7';
import FinalFantasyCSS from 'final-fantasy-css';

FinalFantasyCSS.setTheme('ff7', { persist: true });
```

---

## 2. CSS Cascade Layers (`@layer`)

Final Fantasy CSS declares explicit layers in order:

```css
@layer ff.tokens, ff.base, ff.components, ff.themes, ff.utilities;
```

Any unlayered CSS in your application naturally overrides library styles without needing `!important`.

---

## 3. Core Semantic Tokens

Override any `--ff-*` variable on `:root` or on a specific container:

| Token | Purpose |
| :--- | :--- |
| `--ff-window-bg` | Window panel background / gradient |
| `--ff-window-shadow` | Authentic game border bevel & drop shadow |
| `--ff-surface` / `--ff-surface-elevated` | Card, input, dropdown, and popover surfaces |
| `--ff-border-color` / `--ff-border-subtle` | Component borders and dividers |
| `--ff-text` / `--ff-text-muted` / `--ff-text-heading` | Foreground typography colors |
| `--ff-accent` / `--ff-accent-contrast` | Primary highlight, active states, and focus rings |
| `--ff-hp-fill`, `--ff-mp-fill`, `--ff-atb-fill`, `--ff-limit-fill` | RPG gauge bar fills |
| `--ff-cursor-icon` / `--ff-cursor-size` | Inline SVG menu pointer icon & size |
| `--ff7-tl`, `--ff7-tr`, `--ff7-bl`, `--ff7-br` | Live 4-corner gradient controls for FF7 |

---

## 4. Accessibility & Progressive Enhancement

- **Keyboard Navigation**:
  - `ArrowLeft` / `ArrowRight` / `Home` / `End` navigate `.ff-tablist` tabs.
  - `ArrowUp` / `ArrowDown` / `Home` / `End` navigate `.ff-battle-menu`, `.ff-list-group`, and `.ff-dropdown-menu`.
  - `Escape` closes native `<dialog>` modals, dropdowns, popovers, and mobile nav drawers and restores focus.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` automatically disables cursor bobbing, ATB animations, and modal transitions while ensuring modals still close cleanly.
- **Safe Toasts**: `FinalFantasyCSS.showToast()` constructs DOM nodes with `textContent` and announces updates via `aria-live="polite"`.
