/* Code Collectives — Host adapter for the OFFICIAL Atmosphere SDK 2.0.0.
   This file does not modify/reimplement the SDK engine or its UI.
   Only appropriate opt-ins and host semantic tokens are wired. */
(function () {
  'use strict';
  if (window.__CODE_COLLECTIVES_ATMOSPHERE_ADAPTER__) return;
  window.__CODE_COLLECTIVES_ATMOSPHERE_ADAPTER__ = true;
  if (!window.Atmosphere || typeof window.Atmosphere.init !== 'function') {
    console.warn('Atmosphere SDK v2.0.0 not loaded; Code Collectives experience remains unchanged.');
    return;
  }
  const root = document.documentElement;
  const hasDecorativePhysics = Boolean(document.querySelector('.contact-orb, .identity-mark'));
  const hasBrowserAudio = Boolean(window.AudioContext || window.webkitAudioContext);
  const hasHaptics = typeof navigator.vibrate === 'function';
  const $all = selector => document.querySelectorAll(selector);
  // Decorative-only animation opt-ins. Essential links, form controls and product
  // tiles are never handed to the gravity/physics controller.
  $all('.identity-mark').forEach(el => el.setAttribute('data-at-float', ''));
  $all('.contact-orb').forEach(el => el.setAttribute('data-at-physics', ''));
  $all('.star-field, .code-rain, .contact-orb').forEach(el =>
    el.setAttribute('data-at-distraction', ''));
  $all('.section-heading, .case-copy, .detail-evidence').forEach(el =>
    el.setAttribute('data-at-reveal', ''));
  $all('.case-visual, .price-card, .legal-card').forEach(el =>
    el.setAttribute('data-at-hover', ''));
  $all('.case-proof, .detail-description, .legal-content p, .rate-intro').forEach(el =>
    el.setAttribute('data-at-reading', ''));

  function syncHost({effective: p, resolved}) {
    // Original/static hide the stock SDK background. For user-selected ambient
    // backgrounds, transparent host layers expose that ORIGINAL SDK renderer.
    root.dataset.atHostBackground = String(p.background !== 'original' && p.background !== 'static');
    root.dataset.atHostDensity = p.density;
    root.dataset.atHostCustomized = String(p.glass > 0 || p.blur > 0 ||
      p.elevation !== 'original' || p.radius !== 16 || p.density !== 'original');
    root.dataset.atHostTextScale = String(p.textScale !== 100);
    root.dataset.atHostSpeed = String(p.speed !== 100);
    const effectiveGlass = p.solid || p.contrast ? 0 : Math.max(p.glass, p.blur > 0 ? 22 : 0);
    root.style.setProperty('--cc-at-surface-fill', (100 - effectiveGlass) + '%');
    root.style.setProperty('--cc-at-hover-duration', Math.max(90, Math.round(28000 / p.speed)) + 'ms');
    root.style.setProperty('--cc-at-motion-opacity', p.motion / 100);
    // Keep the site palette coherent with the SDK's resolved appearance.
    root.dataset.atHostAppearance = resolved;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = resolved === 'light' ? '#F5F7F6' : '#030B0D';
  }

  const sdk = window.Atmosphere.init({
    product: 'code-collectives',
    division: 'code',
    defaults: {
      appearance: 'dark', transition: 'fluid', background: 'original',
      gravity: false, floating: false, motion: 65, speed: 100,
      glass: 0, blur: 0, elevation: 'original', radius: 16,
      textScale: 100, density: 'original', performance: 'adaptive',
      sound: false, ambient: false, haptics: false
    },
    features: {
      appearance: true, backgrounds: true, physics: hasDecorativePhysics,
      motion: true, surfaces: true, accessibility: true,
      performance: true, audio: hasBrowserAudio, presets: true
    },
    onChange: syncHost
  });
  // Keep the supplied SDK markup intact. Hide only its unsupported native
  // vibration control on devices (e.g. desktop Macs) lacking navigator.vibrate.
  if (!hasHaptics) {
    const row = document.getElementById('at-f-haptics')?.closest('.at-row');
    if (row) row.hidden = true;
  }
  // The SDK is the sole owner of the GLOBAL theme. Halo's [data-theme] controls
  // live within #haloPreview and deliberately remain independent.
  window.CODE_COLLECTIVES_ATMOSPHERE = sdk;
  document.addEventListener('DOMContentLoaded', () => sdk.refresh(), { once: true });
})();
