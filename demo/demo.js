/**
 * Final Fantasy CSS v2.0 — Showcase & Interactive Playground Controller
 * Kept strictly separate from the distributable library runtime (dist/ff.js).
 */
(function () {
  'use strict';

  const FF = window.FinalFantasyCSS;
  const SFX = window.FinalFantasySFX;
  if (!FF) return;

  const THEME_DATA = {
    ff1: {
      title: 'Final Fantasy I (NES / Pixel Remaster)',
      lead: 'Warrior of Light',
      initials: 'WL',
      party: [
        { name: 'Warrior of Light', initials: 'WL', lv: 50, hp: '999/999', hpPct: 100, mp: '9/9', mpPct: 100, status: 'Protect', critical: false, ko: false },
        { name: 'Thief', initials: 'TH', lv: 48, hp: '142/680', hpPct: 21, mp: '4/6', mpPct: 66, status: 'Haste', critical: true, ko: false },
        { name: 'White Mage', initials: 'WM', lv: 49, hp: '0/540', hpPct: 0, mp: '8/9', mpPct: 88, status: 'KO', critical: false, ko: true }
      ],
      dialogue: [
        'The world is veiled in darkness. The wind stops, the sea is wild, and the earth begins to rot.',
        'Yet the people believe a prophecy: four Warriors of Light shall restore the shine of the Crystals.'
      ],
      limitLabel: 'Class Change Aura',
      variants: [
        { id: '', label: 'NES Black' },
        { id: 'blue', label: 'Classic Blue' }
      ]
    },
    ff4: {
      title: 'Final Fantasy IV (SNES 16-Bit)',
      lead: 'Cecil',
      initials: 'CE',
      party: [
        { name: 'Cecil', initials: 'CE', lv: 72, hp: '5840/5840', hpPct: 100, mp: '420/420', mpPct: 100, status: 'Cover', critical: false, ko: false },
        { name: 'Kain', initials: 'KA', lv: 71, hp: '980/5120', hpPct: 19, mp: '0/0', mpPct: 0, status: 'Jump', critical: true, ko: false },
        { name: 'Rosa', initials: 'RO', lv: 70, hp: '3910/3910', hpPct: 100, mp: '610/640', mpPct: 95, status: 'Regen', critical: false, ko: false }
      ],
      dialogue: [
        'We cannot let Golbez seize the remaining Crystals. Mount the Enterprise — we fly to Baron at dawn.',
        'Paladin light shines brightest when the shadow grows deepest.'
      ],
      limitLabel: 'ATB Burst',
      variants: []
    },
    ff6: {
      title: 'Final Fantasy VI (SNES Metallic Chamfer)',
      lead: 'Terra',
      initials: 'TE',
      party: [
        { name: 'Terra', initials: 'TE', lv: 84, hp: '7420/7420', hpPct: 100, mp: '880/920', mpPct: 96, status: 'Trance', critical: false, ko: false },
        { name: 'Locke', initials: 'LO', lv: 82, hp: '1240/6800', hpPct: 18, mp: '410/520', mpPct: 79, status: 'Haste', critical: true, ko: false },
        { name: 'Edgar', initials: 'ED', lv: 83, hp: '7900/7900', hpPct: 100, mp: '390/460', mpPct: 85, status: 'Safe', critical: false, ko: false }
      ],
      dialogue: [
        'Try changing the Config Window Pattern above — FF VI famously let players pick Marble, Wood, or Slate frames!',
        'Magicite resonance detected. Esper abilities are ready to learn.'
      ],
      limitLabel: 'Desperation Gauge',
      patterns: [
        { id: '', label: 'Classic Blue' },
        { id: 'ff-pattern-marble', label: 'Marble' },
        { id: 'ff-pattern-wood', label: 'Wood' },
        { id: 'ff-pattern-slate', label: 'Slate' }
      ]
    },
    ff7: {
      title: 'Final Fantasy VII (PS1 4-Corner Gradient)',
      lead: 'Cloud',
      initials: 'CL',
      party: [
        { name: 'Cloud', initials: 'CL', lv: 99, hp: '9999/9999', hpPct: 100, mp: '999/999', mpPct: 100, status: 'Haste', critical: false, ko: false },
        { name: 'Tifa', initials: 'TI', lv: 94, hp: '1620/8450', hpPct: 19, mp: '640/780', mpPct: 82, status: 'Fury', critical: true, ko: false },
        { name: 'Barret', initials: 'BA', lv: 92, hp: '9210/9210', hpPct: 100, mp: '510/610', mpPct: 84, status: 'Barrier', critical: false, ko: false }
      ],
      dialogue: [
        'Customize all four corners of this PS1 window gradient in the toolbar above — just like the original FF VII Config menu!',
        'Use Arrow Up/Down inside the Battle Menu to move the gloved cursor with keyboard focus.'
      ],
      limitLabel: 'Limit Break',
      variants: []
    },
    ff8: {
      title: 'Final Fantasy VIII (SeeD Brushed Gunmetal)',
      lead: 'Squall',
      initials: 'SQ',
      party: [
        { name: 'Squall', initials: 'SQ', lv: 88, hp: '9420/9420', hpPct: 100, mp: '100/100', mpPct: 100, status: 'Aura', critical: false, ko: false },
        { name: 'Rinoa', initials: 'RI', lv: 85, hp: '1480/8200', hpPct: 18, mp: '100/100', mpPct: 100, status: 'Regen', critical: true, ko: false },
        { name: 'Zell', initials: 'ZE', lv: 86, hp: '8910/8910', hpPct: 100, mp: '100/100', mpPct: 100, status: 'Haste', critical: false, ko: false }
      ],
      dialogue: [
        '...Whatever. Junctioning 100 Ultima to STR pushes your attack power to the cap.',
        'SeeD tactical interface online. Brushed gunmetal chrome and pale amber highlights calibrated.'
      ],
      limitLabel: 'Crisis Level',
      variants: []
    },
    ff9: {
      title: 'Final Fantasy IX (Ornate Medieval Slate)',
      lead: 'Zidane',
      initials: 'ZI',
      party: [
        { name: 'Zidane', initials: 'ZI', lv: 78, hp: '6480/6480', hpPct: 100, mp: '340/340', mpPct: 100, status: 'Auto-Haste', critical: false, ko: false },
        { name: 'Vivi', initials: 'VI', lv: 76, hp: '810/4620', hpPct: 17, mp: '690/740', mpPct: 93, status: 'Reflect', critical: true, ko: false },
        { name: 'Garnet', initials: 'GA', lv: 77, hp: '5120/5120', hpPct: 100, mp: '620/680', mpPct: 91, status: 'Regen', critical: false, ko: false }
      ],
      dialogue: [
        'You don\'t need a reason to help people. Toggle between Classic Stone Grey and Classic Blue in the toolbar!',
        'Trance gauge nearing maximum — ornate corner rivets rendered cleanly with inline SVG.'
      ],
      limitLabel: 'Trance',
      variants: [
        { id: '', label: 'Stone Grey' },
        { id: 'blue', label: 'Classic Blue' }
      ]
    },
    ff13: {
      title: 'Final Fantasy XIII (Cocoon Crystal Glass)',
      lead: 'Lightning',
      initials: 'LI',
      party: [
        { name: 'Lightning', initials: 'LI', lv: 5, hp: '18500/18500', hpPct: 100, mp: '6/6', mpPct: 100, status: 'COM', role: 'com', critical: false, ko: false },
        { name: 'Hope', initials: 'HO', lv: 5, hp: '3200/14200', hpPct: 22, mp: '6/6', mpPct: 100, status: 'RAV', role: 'rav', critical: true, ko: false },
        { name: 'Snow', initials: 'SN', lv: 5, hp: '24000/24000', hpPct: 100, mp: '5/5', mpPct: 100, status: 'SEN', role: 'sen', critical: false, ko: false }
      ],
      dialogue: [
        'Paradigm Shift ready! Notice how every alert, table, form, and modal automatically adapts to this luminous light theme with AA contrast.',
        'Build the Chain Gauge above 300% to trigger Stagger.'
      ],
      limitLabel: 'Chain / Stagger (345%)',
      variants: []
    },
    ff15: {
      title: 'Final Fantasy XV (Lucian Obsidian Glass)',
      lead: 'Noctis',
      initials: 'NO',
      party: [
        { name: 'Noctis', initials: 'NO', lv: 99, hp: '7820/7820', hpPct: 100, mp: '380/380', mpPct: 100, status: 'Armiger', critical: false, ko: false },
        { name: 'Prompto', initials: 'PR', lv: 96, hp: '1120/5400', hpPct: 21, mp: '180/180', mpPct: 100, status: 'Piercer', critical: true, ko: false },
        { name: 'Gladiolus', initials: 'GL', lv: 98, hp: '9640/9640', hpPct: 100, mp: '150/150', mpPct: 100, status: 'Guard', critical: false, ko: false }
      ],
      dialogue: [
        'Walk tall, my friends. Minimalist obsidian glass, crisp 1px silver hairlines, and royal ice-blue accents.',
        'The Regalia is fueled up and ready for the road ahead.'
      ],
      limitLabel: 'Armiger Gauge',
      variants: []
    }
  };

  const FF7_PRESETS = {
    classic: { tl: '#0058b8', tr: '#002882', bl: '#001860', br: '#000628' },
    shinra: { tl: '#9e1c28', tr: '#580c18', bl: '#380812', br: '#14040a' },
    mako: { tl: '#0c7c68', tr: '#064844', bl: '#042c30', br: '#021218' },
    twilight: { tl: '#5a2ca0', tr: '#2c1664', bl: '#180e44', br: '#08061c' }
  };

  let currentTheme = 'ff7';
  let currentVariant = '';
  let dialogueIdx = 0;

  function renderThemeMeta(theme) {
    const info = THEME_DATA[theme] || THEME_DATA.ff7;
    const titleEl = document.getElementById('demo-active-theme-name');
    if (titleEl) titleEl.textContent = info.title;

    const leadEl = document.getElementById('demo-lead-name');
    if (leadEl) leadEl.textContent = info.lead;

    const limitLabelEl = document.getElementById('demo-limit-label');
    if (limitLabelEl) limitLabelEl.textContent = info.limitLabel;

    // Render Party Roster
    const partyEl = document.getElementById('demo-party-list');
    if (partyEl) {
      partyEl.replaceChildren();
      info.party.forEach((m) => {
        const card = document.createElement('div');
        card.className = 'ff-party-member' + (m.critical ? ' is-critical' : '') + (m.ko ? ' is-ko' : '');

        const avatar = document.createElement('div');
        avatar.className = 'ff-avatar square';
        avatar.textContent = m.initials;

        const body = document.createElement('div');
        body.className = 'ff-party-info';

        const top = document.createElement('div');
        top.className = 'ff-party-top';

        const name = document.createElement('span');
        name.className = 'ff-party-name';
        name.textContent = m.name;

        const right = document.createElement('div');
        right.className = 'ff-flex ff-gap-2 ff-items-center';

        const statusBadge = document.createElement('span');
        statusBadge.className = m.role
          ? `ff-badge ff-badge-${m.role}`
          : `ff-badge ${m.ko ? 'ff-badge-danger' : m.critical ? 'ff-badge-warning' : 'ff-badge-info'}`;
        statusBadge.textContent = m.status;

        const lvBadge = document.createElement('span');
        lvBadge.className = 'ff-badge';
        lvBadge.textContent = `LV ${m.lv}`;

        right.append(statusBadge, lvBadge);
        top.append(name, right);

        const vitals = document.createElement('div');
        vitals.className = 'ff-party-vitals';

        // HP
        const hpWrap = document.createElement('div');
        const hpLabel = document.createElement('div');
        hpLabel.className = 'ff-vital-label';
        const hpKey = document.createElement('span');
        hpKey.className = 'ff-vital-key';
        hpKey.textContent = 'HP';
        const hpVal = document.createElement('span');
        hpVal.className = 'ff-party-hp';
        hpVal.textContent = m.hp;
        hpLabel.append(hpKey, hpVal);
        const hpProg = document.createElement('div');
        hpProg.className = 'ff-progress hp' + (m.critical ? ' is-critical' : '');
        const hpBar = document.createElement('div');
        hpBar.className = 'ff-progress-bar';
        hpBar.style.setProperty('--ff-progress', `${m.hpPct}%`);
        hpProg.append(hpBar);
        hpWrap.append(hpLabel, hpProg);

        // MP
        const mpWrap = document.createElement('div');
        const mpLabel = document.createElement('div');
        mpLabel.className = 'ff-vital-label';
        const mpKey = document.createElement('span');
        mpKey.className = 'ff-vital-key';
        mpKey.textContent = theme === 'ff13' ? 'ATB' : 'MP';
        const mpVal = document.createElement('span');
        mpVal.textContent = m.mp;
        mpLabel.append(mpKey, mpVal);
        const mpProg = document.createElement('div');
        mpProg.className = 'ff-progress mp';
        const mpBar = document.createElement('div');
        mpBar.className = 'ff-progress-bar';
        mpBar.style.setProperty('--ff-progress', `${m.mpPct}%`);
        mpProg.append(mpBar);
        mpWrap.append(mpLabel, mpProg);

        vitals.append(hpWrap, mpWrap);
        body.append(top, vitals);
        card.append(avatar, body);
        partyEl.append(card);
      });
    }

    // Dialogue box
    dialogueIdx = 0;
    renderDialogue(theme);

    // Highlight active theme button
    document.querySelectorAll('[data-demo-theme]').forEach((btn) => {
      const active = btn.dataset.demoTheme === theme;
      btn.classList.toggle('is-active-theme', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    // Render variant / pattern controls
    const variantSlot = document.getElementById('demo-variant-controls');
    if (variantSlot) {
      variantSlot.replaceChildren();
      if (info.variants && info.variants.length) {
        info.variants.forEach((v) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ff-btn ff-btn-sm' + (currentVariant === v.id ? ' ff-btn-primary' : '');
          btn.textContent = v.label;
          btn.addEventListener('click', () => {
            currentVariant = v.id;
            FF.setTheme(currentTheme, { variant: v.id || undefined, persist: true });
            renderThemeMeta(currentTheme);
          });
          variantSlot.append(btn);
        });
      } else if (info.patterns && info.patterns.length) {
        info.patterns.forEach((p) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ff-btn ff-btn-sm';
          btn.textContent = p.label;
          btn.addEventListener('click', () => {
            const root = document.documentElement;
            root.classList.remove('ff-pattern-marble', 'ff-pattern-wood', 'ff-pattern-slate');
            if (p.id) root.classList.add(p.id);
          });
          variantSlot.append(btn);
        });
      }
    }

    // Show/hide 4-corner customizer for FF7 & FF4
    const customizer = document.getElementById('demo-corner-customizer');
    if (customizer) {
      customizer.classList.toggle('ff-hidden', theme !== 'ff7' && theme !== 'ff4');
    }
  }

  function renderDialogue(theme) {
    const info = THEME_DATA[theme] || THEME_DATA.ff7;
    const portrait = document.getElementById('demo-dialogue-portrait');
    const speaker = document.getElementById('demo-dialogue-speaker');
    const text = document.getElementById('demo-dialogue-text');
    if (portrait) portrait.textContent = info.initials;
    if (speaker) speaker.textContent = info.lead;
    if (text) text.textContent = info.dialogue[dialogueIdx % info.dialogue.length];
  }

  function initDemo() {
    // Support ?theme=ff7&variant=blue&section=sec-rpg URL params (great for deep-links & screenshots)
    const params = new URLSearchParams(window.location.search);
    const paramTheme = params.get('theme');
    const paramVariant = params.get('variant');
    const paramSection = params.get('section');

    // Restore saved theme or default to FF7
    let saved = 'ff7';
    let savedVariant = '';
    try {
      saved = window.localStorage.getItem('ff-css-theme') || 'ff7';
      savedVariant = window.localStorage.getItem('ff-css-variant') || '';
    } catch {
      // ignore
    }

    const chosen = paramTheme || saved;
    currentTheme = FF.THEMES.includes(chosen) ? chosen : 'ff7';
    currentVariant = paramTheme ? (paramVariant || '') : savedVariant;
    FF.setTheme(currentTheme, { variant: currentVariant || undefined });
    renderThemeMeta(currentTheme);

    if (paramSection) {
      document.querySelectorAll('.demo-hero, .demo-toolbar, .demo-section, .demo-footer').forEach((el) => {
        if (el.id !== paramSection) el.classList.add('ff-hidden');
      });
    }

    // Theme switcher buttons
    document.querySelectorAll('[data-demo-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentTheme = btn.dataset.demoTheme;
        currentVariant = '';
        document.documentElement.classList.remove('ff-pattern-marble', 'ff-pattern-wood', 'ff-pattern-slate');
        FF.setTheme(currentTheme, { persist: true });
        renderThemeMeta(currentTheme);
      });
    });

    // Dialogue click-to-advance
    const dialogueBox = document.getElementById('demo-dialogue-box');
    if (dialogueBox) {
      dialogueBox.addEventListener('click', () => {
        dialogueIdx += 1;
        renderDialogue(currentTheme);
        if (SFX && SFX.isEnabled()) SFX.play('move');
      });
    }

    // 4-Corner Window Color pickers & presets
    const cornerInputs = {
      tl: document.getElementById('color-tl'),
      tr: document.getElementById('color-tr'),
      bl: document.getElementById('color-bl'),
      br: document.getElementById('color-br')
    };

    Object.entries(cornerInputs).forEach(([corner, input]) => {
      if (!input) return;
      input.addEventListener('input', () => {
        FF.setWindowColors({ [corner]: input.value });
      });
    });

    document.querySelectorAll('[data-window-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = FF7_PRESETS[btn.dataset.windowPreset];
        if (!preset) return;
        FF.setWindowColors(preset);
        Object.entries(preset).forEach(([k, val]) => {
          if (cornerInputs[k]) cornerInputs[k].value = val;
        });
      });
    });

    // Interactive ATB & Limit Break sliders
    const atbSlider = document.getElementById('demo-atb-slider');
    const atbGauge = document.getElementById('demo-atb-gauge');
    const atbReadout = document.getElementById('demo-atb-val');
    if (atbSlider && atbGauge) {
      atbSlider.addEventListener('input', () => {
        FF.setATB(atbGauge, atbSlider.value);
        if (atbReadout) atbReadout.textContent = `${atbSlider.value}%`;
      });
    }

    const limitSlider = document.getElementById('demo-limit-slider');
    const limitWrap = document.getElementById('demo-limit-wrap');
    const limitBar = document.getElementById('demo-limit-bar');
    const limitVal = document.getElementById('demo-limit-val');
    if (limitSlider && limitBar && limitWrap) {
      limitSlider.addEventListener('input', () => {
        const pct = Number(limitSlider.value);
        limitBar.style.setProperty('--ff-limit', `${pct}%`);
        limitWrap.classList.toggle('is-ready', pct >= 100);
        if (limitVal) limitVal.textContent = pct >= 100 ? 'READY!' : `${pct}%`;
      });
    }

    // Optional Web Audio SFX toggle
    const sfxBtn = document.getElementById('demo-sfx-toggle');
    if (sfxBtn && SFX) {
      sfxBtn.addEventListener('click', () => {
        const on = SFX.toggle();
        sfxBtn.textContent = on ? 'SFX: ON' : 'SFX: OFF';
        sfxBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) SFX.play('confirm');
      });
    }

    // Copy snippet buttons
    document.querySelectorAll('[data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const codeEl = document.getElementById(btn.dataset.copyTarget);
        if (!codeEl) return;
        try {
          await navigator.clipboard.writeText(codeEl.textContent);
          FF.showToast('Copied HTML snippet to clipboard.', { title: 'Copied', variant: 'success', timeout: 2400 });
        } catch {
          FF.showToast('Clipboard blocked — select and copy manually.', { title: 'Copy', variant: 'warning', timeout: 2600 });
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDemo, { once: true });
  } else {
    initDemo();
  }
})();
