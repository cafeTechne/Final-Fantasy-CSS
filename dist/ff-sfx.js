/*! Final Fantasy CSS v2.0.0 | MIT License | https://github.com/cafeTechne/Final-Fantasy-CSS */
/**
 * Final Fantasy CSS v2.0 — Optional Web Audio API Retro Menu SFX
 * Zero audio assets required. Disabled by default (opt-in via FinalFantasySFX.enable()).
 */

const FinalFantasySFX = (function () {
  'use strict';

  let ctx = null;
  let enabled = false;
  let volume = 0.12;
  let bindingsAttached = false;

  function getContext() {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, startOffset = 0, type = 'triangle', gainScale = 1) {
    const audio = getContext();
    if (!audio) return;

    const now = audio.currentTime + startOffset;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * gainScale), now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function play(sound = 'move') {
    if (!enabled) return false;
    switch (sound) {
      case 'move':
        tone(880, 0.045, 0, 'triangle', 0.8);
        break;
      case 'confirm':
        tone(1046.5, 0.065, 0, 'triangle', 0.9);
        tone(1318.5, 0.11, 0.055, 'triangle', 1.0);
        break;
      case 'cancel':
        tone(523.25, 0.06, 0, 'triangle', 0.8);
        tone(349.23, 0.11, 0.05, 'triangle', 0.85);
        break;
      case 'error':
        tone(196, 0.09, 0, 'sawtooth', 0.6);
        tone(164.8, 0.14, 0.08, 'sawtooth', 0.6);
        break;
      case 'save':
        tone(659.25, 0.08, 0, 'sine', 0.8);
        tone(783.99, 0.08, 0.075, 'sine', 0.85);
        tone(1046.5, 0.18, 0.15, 'sine', 0.95);
        break;
      default:
        tone(880, 0.05, 0, 'triangle', 0.7);
    }
    return true;
  }

  function isEnabled() {
    return enabled;
  }

  function enable() {
    enabled = true;
    attachAutoBindings();
    return enabled;
  }

  function disable() {
    enabled = false;
    return enabled;
  }

  function toggle() {
    return enabled ? disable() : enable();
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, Number(v) || 0));
    return volume;
  }

  function attachAutoBindings() {
    if (bindingsAttached || typeof document === 'undefined') return;
    bindingsAttached = true;

    document.addEventListener('ff:menu:select', () => play('move'));
    document.addEventListener('ff:tabs:change', () => play('move'));
    document.addEventListener('ff:modal:show', () => play('confirm'));
    document.addEventListener('ff:modal:hide', () => play('cancel'));
    document.addEventListener('ff:theme:change', () => play('save'));
  }

  return {
    isEnabled,
    enable,
    disable,
    toggle,
    setVolume,
    play,
    attachAutoBindings
  };
})();

/* __FF_SFX_EXPORTS__ */
if (typeof window !== 'undefined') {
  window.FinalFantasySFX = FinalFantasySFX;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FinalFantasySFX;
}
