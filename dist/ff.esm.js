/*! Final Fantasy CSS v2.0.0 | MIT License | https://github.com/cafeTechne/Final-Fantasy-CSS */
/**
 * Final Fantasy CSS v2.0 — Interactive Component Runtime
 * Zero-dependency, XSS-safe, keyboard-accessible progressive enhancement.
 */

const FinalFantasyCSS = (function () {
  'use strict';

  const version = '2.0.0';
  const THEMES = ['ff1', 'ff4', 'ff6', 'ff7', 'ff8', 'ff9', 'ff13', 'ff15'];

  const dropdownPortalMap = new WeakMap();
  const dropdownMenuMap = new WeakMap();
  let initialized = false;
  let lastTriggerBeforeModal = null;

  function hasDom() {
    return typeof document !== 'undefined' && typeof window !== 'undefined';
  }

  function normalizeTheme(theme) {
    if (!theme || typeof theme !== 'string') return null;
    const cleaned = theme.trim().toLowerCase().replace(/^theme-/, '');
    return THEMES.includes(cleaned) ? cleaned : null;
  }

  function prefersReducedMotion() {
    if (!hasDom() || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function isMobileViewport() {
    if (!hasDom() || !window.matchMedia) return false;
    return window.matchMedia('(max-width: 576px)').matches;
  }

  function emit(name, detail) {
    if (!hasDom()) return;
    document.dispatchEvent(new CustomEvent(name, { detail }));
  }

  /* -------------------------------------------------------------------------
   * Theming & Window Color Customization
   * ---------------------------------------------------------------------- */

  function setTheme(themeInput, options = {}) {
    if (!hasDom()) return null;
    const theme = normalizeTheme(themeInput);
    if (!theme) return null;

    const target =
      typeof options.target === 'string'
        ? document.querySelector(options.target)
        : options.target || document.documentElement;

    if (!target) return null;

    // Remove previous theme classes
    Array.from(target.classList)
      .filter((c) => /^theme-ff\d+(?:-\w+)?$/.test(c))
      .forEach((c) => target.classList.remove(c));

    target.classList.add(`theme-${theme}`);
    target.setAttribute('data-ff-theme', theme);

    // Optional theme variant (e.g., FF1 'blue' or FF9 'blue')
    if (options.variant) {
      target.classList.add(`theme-${theme}-${options.variant}`);
      target.setAttribute('data-ff-variant', options.variant);
    } else {
      target.removeAttribute('data-ff-variant');
    }

    // Mirror onto document.body so fixed overlays/toasts/dialogs inherit theme tokens
    if (options.syncBody !== false && document.body && target !== document.body) {
      Array.from(document.body.classList)
        .filter((c) => /^theme-ff\d+(?:-\w+)?$/.test(c))
        .forEach((c) => document.body.classList.remove(c));
      document.body.classList.add(`theme-${theme}`);
      document.body.setAttribute('data-ff-theme', theme);
      if (options.variant) {
        document.body.classList.add(`theme-${theme}-${options.variant}`);
        document.body.setAttribute('data-ff-variant', options.variant);
      } else {
        document.body.removeAttribute('data-ff-variant');
      }
    }

    if (options.persist) {
      try {
        window.localStorage.setItem('ff-css-theme', theme);
        if (options.variant) {
          window.localStorage.setItem('ff-css-variant', options.variant);
        } else {
          window.localStorage.removeItem('ff-css-variant');
        }
      } catch {
        // Ignore storage restrictions
      }
    }

    emit('ff:theme:change', { theme, variant: options.variant || null, target });
    return theme;
  }

  function getTheme(target) {
    if (!hasDom()) return null;
    const el = target || document.documentElement;
    const attr = el.getAttribute('data-ff-theme');
    if (attr) return normalizeTheme(attr);
    const cls = Array.from(el.classList).find((c) => /^theme-ff\d+$/.test(c));
    return cls ? normalizeTheme(cls) : null;
  }

  /**
   * Customize FF7 4-corner gradient or FF4 top/bottom gradient live.
   */
  function setWindowColors(colors = {}, target) {
    if (!hasDom()) return;
    const el = target || document.documentElement;
    if (colors.tl) {
      el.style.setProperty('--ff7-tl', colors.tl);
      el.style.setProperty('--ff4-bg-top', colors.tl);
    }
    if (colors.tr) el.style.setProperty('--ff7-tr', colors.tr);
    if (colors.bl) el.style.setProperty('--ff7-bl', colors.bl);
    if (colors.br) {
      el.style.setProperty('--ff7-br', colors.br);
      el.style.setProperty('--ff4-bg-bot', colors.br);
    }
    emit('ff:window-colors:change', { colors, target: el });
  }

  /* -------------------------------------------------------------------------
   * Native <dialog> Modals (Reduced-Motion Safe)
   * ---------------------------------------------------------------------- */

  function showModal(modalOrId, triggerEl) {
    if (!hasDom()) return false;
    const modal = typeof modalOrId === 'string' ? document.getElementById(modalOrId) : modalOrId;
    if (!modal || typeof modal.showModal !== 'function') return false;

    if (!modal.open) {
      lastTriggerBeforeModal = triggerEl || document.activeElement;
      modal.classList.remove('closing');
      modal.showModal();
      modal.classList.add('show');
      emit('ff:modal:show', { modal });
    }
    return true;
  }

  function hideModal(modalOrId) {
    if (!hasDom()) return false;
    const modal = typeof modalOrId === 'string' ? document.getElementById(modalOrId) : modalOrId;
    if (!modal || typeof modal.close !== 'function') return false;
    if (!modal.open) return false;

    const finalize = () => {
      modal.classList.remove('closing', 'show');
      if (modal.open) modal.close();
      emit('ff:modal:hide', { modal });
      if (lastTriggerBeforeModal && typeof lastTriggerBeforeModal.focus === 'function') {
        lastTriggerBeforeModal.focus();
      }
      lastTriggerBeforeModal = null;
    };

    if (prefersReducedMotion()) {
      finalize();
      return true;
    }

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      finalize();
    };

    modal.classList.add('closing');
    modal.addEventListener('animationend', done, { once: true });
    // Safety fallback in case animation is disabled or interrupted
    window.setTimeout(done, 220);
    return true;
  }

  /* -------------------------------------------------------------------------
   * Dropdowns (Desktop Anchored + Mobile Portaled Bottom Sheet)
   * ---------------------------------------------------------------------- */

  function getDropdownMenu(dropdown) {
    if (!dropdown) return null;
    return dropdown.querySelector('.ff-dropdown-menu') || dropdownMenuMap.get(dropdown) || null;
  }

  function portalDropdownMenu(dropdown) {
    const menu = dropdown.querySelector('.ff-dropdown-menu');
    if (!menu) return null;
    if (dropdownPortalMap.has(menu)) return menu;

    dropdownPortalMap.set(menu, { parent: menu.parentNode, next: menu.nextSibling });
    dropdownMenuMap.set(dropdown, menu);
    menu.classList.add('ff-dropdown-portal');
    document.body.appendChild(menu);
    return menu;
  }

  function restoreDropdownMenu(menu, fallbackParent) {
    if (!menu) return;
    menu.classList.remove('ff-dropdown-portal');
    const meta = dropdownPortalMap.get(menu);
    if (meta && meta.parent) {
      meta.parent.insertBefore(menu, meta.next || null);
    } else if (fallbackParent && !fallbackParent.contains(menu)) {
      fallbackParent.appendChild(menu);
    }
    if (fallbackParent) dropdownMenuMap.delete(fallbackParent);
    dropdownPortalMap.delete(menu);
  }

  function ensureDropdownBackdrop() {
    if (!isMobileViewport()) return null;
    let backdrop = document.querySelector('.ff-dropdown-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'ff-dropdown-backdrop';
      backdrop.addEventListener('click', closeAllDropdowns);
      document.body.appendChild(backdrop);
    }
    return backdrop;
  }

  function removeDropdownBackdrops() {
    document.querySelectorAll('.ff-dropdown-backdrop').forEach((el) => el.remove());
  }

  function syncDropdownAria(dropdown, expanded) {
    const trigger = dropdown.querySelector('[data-action="toggle-dropdown"], .ff-dropdown-toggle');
    if (trigger) trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  function openDropdown(dropdownOrId) {
    if (!hasDom()) return false;
    const dropdown = typeof dropdownOrId === 'string' ? document.getElementById(dropdownOrId) : dropdownOrId;
    if (!dropdown) return false;

    closeAllDropdowns();
    const menu = getDropdownMenu(dropdown);
    if (menu) {
      if (isMobileViewport()) {
        portalDropdownMenu(dropdown);
      } else {
        restoreDropdownMenu(menu, dropdown);
      }
    }

    dropdown.classList.add('show');
    syncDropdownAria(dropdown, true);
    ensureDropdownBackdrop();
    emit('ff:dropdown:show', { dropdown, menu });
    return true;
  }

  function closeDropdown(dropdownOrId) {
    if (!hasDom()) return false;
    const dropdown = typeof dropdownOrId === 'string' ? document.getElementById(dropdownOrId) : dropdownOrId;
    if (!dropdown) return false;

    dropdown.classList.remove('show');
    syncDropdownAria(dropdown, false);
    const menu = getDropdownMenu(dropdown);
    if (menu) restoreDropdownMenu(menu, dropdown);
    removeDropdownBackdrops();
    emit('ff:dropdown:hide', { dropdown });
    return true;
  }

  function toggleDropdown(dropdownOrId) {
    if (!hasDom()) return false;
    const dropdown = typeof dropdownOrId === 'string' ? document.getElementById(dropdownOrId) : dropdownOrId;
    if (!dropdown) return false;
    return dropdown.classList.contains('show') ? closeDropdown(dropdown) : openDropdown(dropdown);
  }

  function closeAllDropdowns() {
    if (!hasDom()) return;
    document.querySelectorAll('.ff-dropdown.show').forEach((dropdown) => {
      closeDropdown(dropdown);
    });
    removeDropdownBackdrops();
  }

  /* -------------------------------------------------------------------------
   * Popovers (Viewport-Clamped Positioning)
   * ---------------------------------------------------------------------- */

  function openPopover(popoverEl, triggerEl) {
    if (!hasDom() || !popoverEl) return false;
    closeAllPopovers(popoverEl);

    const parent = popoverEl.offsetParent || popoverEl.parentElement;
    if (triggerEl && parent) {
      const parentRect = parent.getBoundingClientRect();
      const btnRect = triggerEl.getBoundingClientRect();
      let left = Math.round(btnRect.left - parentRect.left);
      let top = Math.round(btnRect.bottom - parentRect.top) + 8;

      popoverEl.style.left = `${left}px`;
      popoverEl.style.top = `${top}px`;
      popoverEl.classList.add('show');

      const popRect = popoverEl.getBoundingClientRect();
      const margin = 8;
      if (popRect.right > window.innerWidth - margin) {
        left -= Math.round(popRect.right - (window.innerWidth - margin));
      }
      if (popRect.left < margin) {
        left += Math.round(margin - popRect.left);
      }
      if (popRect.bottom > window.innerHeight - margin) {
        const above = Math.round(btnRect.top - parentRect.top) - popRect.height - 8;
        if (above >= 0) top = above;
      }

      popoverEl.style.left = `${left}px`;
      popoverEl.style.top = `${top}px`;
    } else {
      popoverEl.classList.add('show');
    }

    if (triggerEl) triggerEl.setAttribute('aria-expanded', 'true');
    emit('ff:popover:show', { popover: popoverEl, trigger: triggerEl || null });
    return true;
  }

  function closePopover(popoverEl, triggerEl) {
    if (!hasDom() || !popoverEl) return false;
    popoverEl.classList.remove('show');
    if (triggerEl) triggerEl.setAttribute('aria-expanded', 'false');
    emit('ff:popover:hide', { popover: popoverEl });
    return true;
  }

  function togglePopover(popoverEl, triggerEl) {
    if (!popoverEl) return false;
    return popoverEl.classList.contains('show')
      ? closePopover(popoverEl, triggerEl)
      : openPopover(popoverEl, triggerEl);
  }

  function closeAllPopovers(exceptEl) {
    if (!hasDom()) return;
    document.querySelectorAll('.ff-popover.show').forEach((pop) => {
      if (pop !== exceptEl) {
        const trigger = document.querySelector(`[data-popover="${pop.id}"]`);
        closePopover(pop, trigger);
      }
    });
  }

  /* -------------------------------------------------------------------------
   * Responsive Navbar Drawer
   * ---------------------------------------------------------------------- */

  function ensureNavbarBackdrop() {
    let backdrop = document.querySelector('.ff-navbar-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'ff-navbar-backdrop';
      backdrop.addEventListener('click', closeAllNavbars);
      document.body.appendChild(backdrop);
    }
    return backdrop;
  }

  function removeNavbarBackdrop() {
    document.querySelectorAll('.ff-navbar-backdrop').forEach((el) => el.remove());
  }

  function closeAllNavbars() {
    if (!hasDom()) return;
    document.querySelectorAll('.ff-navbar.expanded').forEach((navbar) => {
      navbar.classList.remove('expanded');
      const toggle = navbar.querySelector('.ff-navbar-toggle, [data-action="toggle-nav"]');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
    removeNavbarBackdrop();
  }

  function toggleNavbar(navbar, toggleEl) {
    if (!hasDom() || !navbar) return false;
    const expand = !navbar.classList.contains('expanded');
    if (expand) {
      closeAllNavbars();
      navbar.classList.add('expanded');
      if (toggleEl) toggleEl.setAttribute('aria-expanded', 'true');
      ensureNavbarBackdrop();
    } else {
      navbar.classList.remove('expanded');
      if (toggleEl) toggleEl.setAttribute('aria-expanded', 'false');
      removeNavbarBackdrop();
    }
    return expand;
  }

  /* -------------------------------------------------------------------------
   * Toasts (XSS-Safe DOM Construction + ARIA Live Region)
   * ---------------------------------------------------------------------- */

  function ensureToastContainer() {
    let container = document.querySelector('.ff-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'ff-toast-container';
      container.setAttribute('role', 'region');
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-label', 'Notifications');
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, options = {}) {
    if (!hasDom()) return null;
    const opts = typeof options === 'number' ? { timeout: options } : options;
    const title = opts.title || 'Notice';
    const timeout = typeof opts.timeout === 'number' ? opts.timeout : 4000;
    const variant = opts.variant || 'info';

    const container = ensureToastContainer();
    const toast = document.createElement('div');
    toast.className = `ff-toast ff-toast-${variant}`;
    toast.setAttribute('role', 'status');

    const header = document.createElement('div');
    header.className = 'ff-toast-header';

    const titleEl = document.createElement('span');
    titleEl.textContent = String(title);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ff-toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.textContent = '\u00d7';

    header.append(titleEl, closeBtn);

    const body = document.createElement('div');
    body.className = 'ff-toast-body';
    body.textContent = String(message ?? '');

    toast.append(header, body);
    container.appendChild(toast);

    const removeToast = () => {
      toast.classList.remove('show');
      window.setTimeout(() => toast.remove(), prefersReducedMotion() ? 0 : 280);
    };

    closeBtn.addEventListener('click', removeToast);

    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => toast.classList.add('show'));
    } else {
      toast.classList.add('show');
    }

    if (timeout > 0) {
      window.setTimeout(removeToast, timeout);
    }

    emit('ff:toast:show', { toast, message: String(message ?? ''), title, variant });
    return toast;
  }

  /* -------------------------------------------------------------------------
   * Tabs (ARIA + Arrow/Home/End Keyboard Navigation)
   * ---------------------------------------------------------------------- */

  function activateTab(tab, focusTab = true) {
    if (!hasDom() || !tab) return false;
    const tablist = tab.closest('[role="tablist"]');
    if (!tablist) return false;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    tabs.forEach((t) => {
      t.setAttribute('aria-selected', 'false');
      t.setAttribute('tabindex', '-1');
      t.classList.remove('active');
      const panelId = t.getAttribute('aria-controls');
      if (panelId) {
        const panel = document.getElementById(panelId);
        if (panel) {
          panel.hidden = true;
          panel.classList.remove('active');
        }
      }
    });

    tab.setAttribute('aria-selected', 'true');
    tab.setAttribute('tabindex', '0');
    tab.classList.add('active');

    const panelId = tab.getAttribute('aria-controls');
    if (panelId) {
      const panel = document.getElementById(panelId);
      if (panel) {
        panel.hidden = false;
        panel.classList.add('active');
      }
    }

    if (focusTab && typeof tab.focus === 'function') tab.focus();
    emit('ff:tabs:change', { tab });
    return true;
  }

  /* -------------------------------------------------------------------------
   * Controllable ATB Gauge Helper
   * ---------------------------------------------------------------------- */

  function setATB(target, percent) {
    if (!hasDom()) return;
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
    el.style.setProperty('--ff-atb', `${clamped}%`);
    el.classList.toggle('is-ready', clamped >= 100);
    el.setAttribute('aria-valuenow', String(Math.round(clamped)));
  }

  /* -------------------------------------------------------------------------
   * Global Delegated Event Bindings (Auto-Initialized Once)
   * ---------------------------------------------------------------------- */

  function handleDocumentClick(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;

    // 1. Click outside overlays closes them cleanly
    if (!target.closest('.ff-popover') && !target.closest('[data-action="toggle-popover"]')) {
      closeAllPopovers();
    }
    if (!target.closest('.ff-dropdown') && !target.closest('.ff-dropdown-menu')) {
      closeAllDropdowns();
    }
    if (!target.closest('.ff-navbar')) {
      closeAllNavbars();
    }

    // 2. Clicking native <dialog> backdrop
    if (target.tagName === 'DIALOG' && target.classList.contains('ff-modal')) {
      const rect = target.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) {
        hideModal(target);
        return;
      }
    }

    // 3. Explicit data-action handlers
    const actionEl = target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.dataset.action;
      switch (action) {
        case 'set-theme':
          if (actionEl.dataset.theme) {
            setTheme(actionEl.dataset.theme, {
              variant: actionEl.dataset.variant || undefined,
              persist: actionEl.dataset.persist === 'true'
            });
          }
          return;
        case 'show-modal':
          showModal(actionEl.dataset.modal, actionEl);
          return;
        case 'hide-modal':
          hideModal(actionEl.dataset.modal || actionEl.closest('dialog'));
          return;
        case 'toggle-dropdown':
          toggleDropdown(actionEl.dataset.target || actionEl.closest('.ff-dropdown'));
          return;
        case 'toggle-popover': {
          const popId = actionEl.dataset.popover;
          const pop = popId
            ? document.getElementById(popId)
            : actionEl.parentElement?.querySelector('.ff-popover');
          if (pop) togglePopover(pop, actionEl);
          return;
        }
        case 'toggle-nav':
          toggleNavbar(actionEl.closest('.ff-navbar'), actionEl);
          return;
        case 'show-toast':
          showToast(actionEl.dataset.message || 'Action completed.', {
            title: actionEl.dataset.title || 'Notice',
            variant: actionEl.dataset.variant || 'info'
          });
          return;
        default:
          break;
      }
    }

    // 4. Accordion toggle with ARIA sync
    const accHeader = target.closest('.ff-accordion-header');
    if (accHeader) {
      const item = accHeader.closest('.ff-accordion-item');
      if (item) {
        const isActive = item.classList.toggle('active');
        accHeader.setAttribute('aria-expanded', isActive ? 'true' : 'false');
        emit('ff:accordion:toggle', { item, expanded: isActive });
      }
      return;
    }

    // 5. Tabs click
    const tab = target.closest('[role="tab"]');
    if (tab) {
      activateTab(tab, true);
      return;
    }

    // 6. Interactive list-group / battle menu selection
    const listItem = target.closest('.ff-list-group-item');
    if (listItem && !listItem.classList.contains('disabled')) {
      const list = listItem.closest('.ff-list-group');
      if (list && list.dataset.selectable !== 'false') {
        list.querySelectorAll('.ff-list-group-item').forEach((li) => {
          li.classList.remove('active');
          li.setAttribute('aria-selected', 'false');
        });
        listItem.classList.add('active');
        listItem.setAttribute('aria-selected', 'true');
        emit('ff:menu:select', { item: listItem, list });
      }
    }

    // 7. Removable chips
    const chipRemove = target.closest('.ff-chip-remove');
    if (chipRemove) {
      const chip = chipRemove.closest('.ff-chip');
      if (chip) {
        chip.remove();
        emit('ff:chip:remove', { chip });
      }
      return;
    }

    // 8. Dismissible alerts
    const closeBtn = target.closest('.ff-close-btn');
    if (closeBtn && !closeBtn.closest('dialog')) {
      const alert = closeBtn.closest('.ff-alert');
      if (alert) alert.remove();
    }
  }

  function handleDocumentKeydown(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;

    // Escape closes dropdowns, popovers, and mobile nav drawers
    if (event.key === 'Escape') {
      closeAllNavbars();
      closeAllDropdowns();
      closeAllPopovers();
      return;
    }

    // Tabs keyboard navigation
    const tab = target.closest('[role="tab"]');
    if (tab) {
      const tablist = tab.closest('[role="tablist"]');
      if (!tablist) return;
      const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
      const idx = tabs.indexOf(tab);
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        activateTab(tabs[(idx + 1) % tabs.length], true);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        activateTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
      } else if (event.key === 'Home') {
        event.preventDefault();
        activateTab(tabs[0], true);
      } else if (event.key === 'End') {
        event.preventDefault();
        activateTab(tabs[tabs.length - 1], true);
      }
      return;
    }

    // Roving ArrowUp/ArrowDown navigation for RPG menus & dropdowns
    const menuContainer = target.closest('.ff-list-group, .ff-dropdown-menu');
    if (menuContainer && (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End')) {
      const itemSelector = menuContainer.classList.contains('ff-dropdown-menu')
        ? '.ff-dropdown-item:not(:disabled)'
        : '.ff-list-group-item:not(.disabled)';
      const items = Array.from(menuContainer.querySelectorAll(itemSelector));
      if (!items.length) return;
      const idx = items.indexOf(target.closest(itemSelector));
      if (idx === -1) return;

      event.preventDefault();
      let nextIdx = idx;
      if (event.key === 'ArrowDown') nextIdx = (idx + 1) % items.length;
      if (event.key === 'ArrowUp') nextIdx = (idx - 1 + items.length) % items.length;
      if (event.key === 'Home') nextIdx = 0;
      if (event.key === 'End') nextIdx = items.length - 1;

      const nextItem = items[nextIdx];
      if (nextItem) {
        if (menuContainer.classList.contains('ff-list-group')) {
          items.forEach((el) => el.classList.remove('active'));
          nextItem.classList.add('active');
        }
        nextItem.focus();
      }
    }
  }

  function init() {
    if (!hasDom() || initialized) return;
    initialized = true;

    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleDocumentKeydown);

    // Ensure native dialog Escape key cleans up .show class
    document.addEventListener(
      'cancel',
      (event) => {
        if (event.target instanceof HTMLDialogElement && event.target.classList.contains('ff-modal')) {
          event.preventDefault();
          hideModal(event.target);
        }
      },
      true
    );
  }

  if (hasDom()) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      init();
    }
  }

  return {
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
  };
})();

export const {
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
