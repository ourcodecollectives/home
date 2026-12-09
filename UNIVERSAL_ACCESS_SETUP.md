# The Collectives floating access — V27

## Status

The reusable floating control is installed on each public HTML page, including product pages.
It uses the four-part brand mark extracted from the supplied/retrieved **The Collectives Brand System Guidelines.png** artwork (no redesign or recoloring). A high-resolution standalone official parent SVG was not accessible; replace the raster logo PNGs with official high-resolution layer exports when available.

The master destination is now set to **https://ourcollectives.github.io/home/** as provided by the owner. This address was not independently confirmed reachable from this environment.

## Destination configuration

Open `collectives-access-config.js` and set:

```js
window.COLLECTIVES_MASTER_URL = 'https://ourcollectives.github.io/home/';
```

The exact address above was provided by the owner. The control is a native, keyboard-accessible link that opens the master website in the same tab.

## Copy this component across sister sites

Copy `collectives-access.css`, `collectives-access.js`, `collectives-access-config.js`, and the six `assets/collectives-*.png` files. On each HTML page, add:

```html
<link rel="stylesheet" href="collectives-access.css">
<script src="collectives-access-config.js" defer></script>
<script src="collectives-access.js" data-collectives-access defer></script>
```

For HTML pages in subdirectories prefix those files with `../`. The JavaScript locates artwork relative to its own path. Repeated script execution does not create duplicate controls.

## Accessibility and motion

- 46px logo-only circle that expands to “discover our collectives” on mouse hover or keyboard focus; 24px desktop or 16px mobile inset plus safe area
- touch screens default to the compact circular logo; keyboard focus can expand it
- one-shot blur entrance + per-color translation into the center (no rotation)
- reduced-motion preference disables animation
- accessible name and focus ring; correct master site URL is configured
- hides behind open native dialogs, lifts above common chat widgets/contact submit controls

## Deployment

Extract `Code_Collectives_V27_Logo_Hover_Universal_Access_GitHub_Ready.zip` and upload its contents to the **repository root**. Preserve directories, especially `assets/` and `products/`. The ZIP is less than 100 files. GitHub Pages must have `index.html` at the root.

## Verification notes

Browser interaction and responsiveness were checked with a local test harness; the destination URL is supplied by the owner, but its live availability should be checked after deployment.
