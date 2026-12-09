# Code Collectives V30 — Atmosphere SDK v2.0.0 integration

**Site:** Code Collectives V29, upgraded in place (V30). **SDK source:** user-provided `Atmosphere_SDK_v2.0.0.zip`.

## Implementation

- The three official SDK files are included **byte-for-byte** in `assets/atmosphere/2.0.0/` (`atmosphere.js`, `atmosphere.css`, `atmosphere-bootstrap.js`). The SDK interface/engine was not rewritten or restyled.
- The official bootstrap runs in every HTML `<head>` before product styling; the tiny `code-atmosphere-prepaint.js` preserves the original dark first visit and honors saved light/system preferences.
- `code-atmosphere-adapter.js` initializes the one official control center with `product:'code-collectives'`, `division:'code'` (`#10AD89`), default dark/Original background, and integrates page-specific opt-in effects. The Halo demo theme controls are local to its example and are not global theme controllers.
- `code-atmosphere-adapter.css` maps the official semantic appearance tokens to Code Collectives' original site, legal pages, pricing, product pages, surface blur/glass/elevation/radius, accessibility, text size/density, performance and opt-in backgrounds. No galaxy background is forced.
- The site-owned `app.js` is connected to Atmosphere's `Eco`/`Reduce Motion` state so the existing scrolling intro loops stop, rather than simply showing selected switches.
- Floating launcher: bottom-left, official three-ring logo, expands to “Atmosphere” on hover/focus; opens upward. Universal Collectives Access stays bottom-right. The homepage intro control is offset above the launcher.
- All 21 HTML documents, including the product pages and redirect pages, load the same pinned SDK build.

## User-visible compatibility matrix

| SDK feature | Code Collectives integration |
|---|---|
| Light/Dark/System | SDK controls + host semantic theme on home, pricing, legal, product pages; concept screenshots stay images |
| Circular reveal | Official SDK View Transition where available; official fallback elsewhere |
| Original + background gallery | SDK gallery, with opt-in transparency on host page sections |
| Gravity/floating | Opt-in **decorative** contact orb / logo; never essential buttons, product tiles, forms |
| Animation intensity/speed, scroll/hover | SDK-owned transitions/backgrounds + opt-in host reveals/hover and motion-speed mapping |
| Glass/blur/shadow/radius/density/text scaling | Connected to representative website cards/surfaces, reading areas, form content |
| Focus, reading, high contrast, reduce transparency/motion | SDK + host CSS adaptations for selected page elements |
| Eco/adaptive/high | SDK settings and Eco pauses site hero-motion effects; no hardware power telemetry |
| Sound/ambient and haptics | SDK audio/feedback where browser permits, requires user gesture/device support; defaults OFF. Unsupported native vibration control is hidden without modifying SDK source |
| Experience presets, import/export and local preferences | Official SDK implementation, scoped to `code-collectives` and the browser origin |

## Known limitations

- SDK `package.json` and runtime API report `2.0.0`, but its README still begins with “1.0.0” and the JS comment says “1.2.0.” These headers are upstream documentation inconsistencies; the official files were **not modified**.
- Logo geometry is the exact supplied SDK's concentric-circle SVG. The SDK README cautions this is reconstructed, not a verified approved master-vector file; replace only if the product owner provides its official master artwork through a future SDK release.
- Safari/Firefox, physical mobile device haptics/audio, real graphics performance, and live-origin localStorage persistence still require deployment QA. The restricted test environment blocks local network/file navigation; Chromium UI testing used in-memory source (with simulated browser persistence across page loads).
- No native device adapters, collision physics, account syncing, battery/GPU probing, arbitrary page navigation transitions or user-uploaded backgrounds are included in this SDK. All project visuals, existing product data and inquiry configuration were preserved.
- External Google Fonts may load when online; the official SDK is dependency-free. The site’s existing inquiry endpoint is **not configured for delivery** until verified legal/business settings are provided.
- No live GitHub changes were made. Upload the contents of this ZIP to the GitHub Pages repository root, preserving directory paths. Existing older repository files are not automatically removed by browser upload.

## QA performed

- Official SDK: `node tests/unit.cjs` (10 groups), `python tests/browser.py`, `python tests/adaptive.py` all passed.
- Integrated Chromium in-memory: one launcher, brand accent, native card anchored above launcher, background gallery, host theme and cards, decorative opt-ins, Eco/reduced motion, Escape close, no JS errors.
- Responsive checks: 320×600, 390×844, 768×1024, 1024×768, 1440×900, panel entirely within viewport.
- Local preference storage: simulated localStorage write/hydration across home + Halo product page; pricing page light mode confirmed. Native persistent storage in sandbox could not be exercised because of browser origin restrictions.
- Every local HTML stylesheet, script and image reference checked for existence. Official SDK SHA256 compared exactly to uploaded ZIP.

## Deployment

1. Extract the GitHub-ready ZIP; **upload its contents**, not the enclosing folder/ZIP.
2. Ensure `index.html` is at repository root and `assets/atmosphere/2.0.0/` exists with all three official SDK files.
3. Keep the existing `collectives-access-config.js` URL setting; the Universal Access button remains independent.
4. Check GitHub Pages deployment and test appearance switching, gallery, saved prefs, keyboard, color contrast, project dialogs, inquiry form and mobile layout on the live origin.
