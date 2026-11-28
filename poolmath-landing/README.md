# PoolMath Landing Page — Developer Handoff

A standalone, theme-agnostic landing section for the PoolMath app. Everything is
scoped under `.pm-landing`; it sets **no page background** so it inherits the host
WordPress theme. No frameworks — vanilla HTML/CSS/JS only.

## What's in here

```
poolmath-landing/
├── index.html        Self-contained page: CSS + JS inlined, images -> ./assets/.
├── css/landing.css   The same CSS, standalone (for enqueuing in production).
├── js/landing.js     The same JS, standalone (one dependency-free IIFE).
├── assets/           App screenshots (.webp), store badges, and the TFP logo.
└── README.md         This file.
```

## WordPress integration

1. **Markup:** copy the `<div class="pm-landing"> … </div>` block from `index.html` into a
   **Custom HTML block** — not the Classic/visual editor, which runs `wpautop` and injects
   stray `<p>`/`<br>` tags that break the layout.
2. **CSS:** enqueue `css/landing.css` (child theme) or paste it into Additional CSS.
3. **JS:** enqueue `js/landing.js` in the footer / `defer`.
4. **Images:** upload `assets/` to the Media Library and find/replace `assets/` with that URL.

**Permissions:** the showcase and the stat counters rely on `data-*`, `aria-*`, `style` and
`role` attributes. Paste as an admin with `unfiltered_html`, or `wp_kses` strips them and
those pieces silently stop working.

## Before launch
- Stats and testimonials are placeholders — real ones come from the CoWork version at merge.
- Verify App Store / Google Play / "Learn More" links and the $7.99/year price (3 spots).
- The Google Play badge is a recreation; swap in Google's official artwork.
- Uses modern CSS (`color-mix`, `grid-template-rows` animation, `text-wrap`) — fine in
  current browsers; add fallbacks only if old in-app webviews must be supported.
