# BUILD SPEC — "For You, Under Every Star"

A 7-page interactive birthday site. Build this **phase by phase**. After each phase, **STOP and wait for my confirmation** before continuing.

---

## 0. Project Context

**Who it's for:** My girlfriend. Her birthday.
**Goal:** She opens a link on her phone, scrolls, and is speechless. Not a template. Not a slideshow.
**Delivery:** A public Vercel URL. She has no VS Code, no terminal, no dev tools. Just a link.

**Non-negotiable moments:**
1. A **hidden moon** on one page. It is invisible inside the clouds until she **zooms in** (pinch on mobile / ctrl+scroll or a zoom control on desktop). When it appears, it says: **"what are you doing here?"**
2. A **final cake page**. A knife follows her cursor/finger. When she **drags the knife across the cake**, the cake actually cuts — the slice separates.

---

## 1. Tech Stack (do not substitute)

- **Vite + React 18 + TypeScript**
- **Tailwind CSS** (v3)
- **Framer Motion** — page transitions, reveals
- **react-router-dom** — 7 routes
- **No backend. No database. No API calls.** Fully static.
- Deploy target: **Vercel** (static build, zero config)

Keep the bundle small. Lazy-load pages. Compress images at build.

---

## 2. Assets

I will place **6 photos** of her in `/public/images/` named:

```
her-1.jpg  her-2.jpg  her-3.jpg
her-4.jpg  her-5.jpg  her-6.jpg
```

Use **every one of the 6**, each on a different page. Never repeat a photo. If a page needs a photo I haven't assigned, ask me — don't guess.

Placeholders: if the file is missing at build time, render a soft dark-rose gradient block with the caption `photo loading…` so the layout never breaks.

---

## 3. Design System — lock this in before writing any component

**Direction:** Starry romantic night, with a **scrapbook base and doodle accents**. Think: a handmade paper journal left open on a windowsill, at night, under a real sky. The paper is real and textured. The sky behind it is real and moving. The doodles are drawn *by hand, by me, for her.*

The paper is warm and physical. The night behind it is deep and infinite. That contrast is the whole design.

### Color tokens (use exactly these — define in `tailwind.config.js`)

```js
colors: {
  midnight:  '#0B0A1F',  // deep night sky — page background
  velvet:    '#1C1233',  // secondary night, for depth layers
  rosewood:  '#6E1F35',  // deep rose — headings, ink accents
  blush:     '#E8A9B8',  // soft pink — doodles, hearts, highlights
  parchment: '#F3E7D8',  // aged paper — cards, tape, notes
  starlight: '#FFF4D6',  // warm star glow — stars, moon, glints
}
```

Never use pure white (`#FFF`) or pure black. Ever. Stars are `starlight`, not white.

### Typography

- **Display:** `Cormorant Garamond` (weights 300, 400 italic, 600) — page titles, the big emotional lines. Used with restraint, large, generous letter-spacing when small.
- **Handwritten:** `Caveat` (400, 700) — doodle labels, margin notes, the polaroid captions, the moon's line. This is *my* handwriting in the world of the site.
- **Body:** `Karla` (400, 500) — paragraphs, anything that has to be read comfortably.

Load via `@fontsource` packages, not Google CDN (offline-safe, faster).

Type scale: `12 / 14 / 16 / 20 / 28 / 40 / 64`. Nothing in between.

### Scrapbook material rules

Every element that holds content sits on **paper**:
- Paper cards: `parchment` bg, `2–4px` random rotation (`-3deg` to `3deg`), soft drop shadow, slightly irregular border radius.
- **Washi tape**: a translucent colored rectangle rotated across a corner of each photo/note. Two tape colors: `blush` at 60% opacity, `rosewood` at 40%.
- **Doodles**: SVG, hand-drawn feel — wobbly strokes, `stroke-linecap: round`, stroke weight `2–2.5`. Hearts, arrows, little stars, underlines, a squiggle. They are **drawn on**, so they should slightly overlap the paper edges. Use `blush` and `rosewood`.
- **Photos** are polaroids: parchment frame, thicker bottom margin, a `Caveat` caption in the margin.

### Signature element (the thing she remembers)

**The sky is one continuous, persistent night.** A single starfield component mounts **once at the app root**, behind everything, and **never unmounts on route change**. The paper pages change. The stars do not. She scrolls through seven pages and the same sky is always there behind them — which is the point.

Implementation: `<Starfield />` in the layout, `position: fixed`, `z-index: 0`. Routes render at `z-index: 10`. Canvas-based, ~150 stars, slow twinkle (opacity oscillation, staggered phase), 3 depth layers with slight parallax on scroll. Add **one shooting star** that crosses roughly every 40 seconds, at a random angle. Do not overdo it.

### Motion

- Page transitions: cross-fade + `y: 12px` rise, `400ms`, `ease-out`. Nothing bouncy.
- Content on each page: staggered reveal on mount, `80ms` between children.
- Doodles: draw-on effect using SVG `stroke-dasharray` / `stroke-dashoffset` animation, ~600ms.
- Hover on photos: lift `4px`, rotation eases toward `0deg`.
- **Respect `prefers-reduced-motion`**: kill the twinkle, kill the shooting star, kill the stagger. Keep the content.

---

## 4. Site Structure — 7 pages

Routing is a **linear journey**, not a menu. Each page has one soft "next" affordance at the bottom — a hand-drawn arrow doodle with a `Caveat` label. No navbar. No page numbers cluttering it.

Persistent bottom-left: a tiny doodle progress mark (7 small hand-drawn stars, filled as she advances). Subtle. `blush`, 40% opacity.

| # | Route | Name | Photo | Purpose |
|---|-------|------|-------|---------|
| 1 | `/` | The Arrival | — | Open the door |
| 2 | `/us` | The Polaroids | her-1, her-2 | Memory wall |
| 3 | `/why` | Reasons | her-3 | Why I love her |
| 4 | `/sky` | **The Hidden Moon** | — | THE ZOOM MOMENT |
| 5 | `/letter` | The Letter | her-4 | The words |
| 6 | `/wish` | The Wish | her-5 | Make a wish |
| 7 | `/cake` | **The Cake** | her-6 | THE CUT MOMENT |

---

## 5. Page Specs

### Page 1 — `/` The Arrival

Full-bleed night. Stars already twinkling.

Center: a single `parchment` card, tilted `-2deg`, taped at the top-left and bottom-right with washi tape.

On the card, in `Cormorant Garamond`, sequenced reveal:

> *I looked for the right words for a long time.*
> *Then I decided to build them instead.*

Below, in `Caveat`, smaller: `happy birthday, my love`

A doodle heart draws itself beneath the text.

Entry: the card fades in from `opacity: 0` at `scale: 0.96` over `900ms`. Stars fade in first, card second. Let it breathe — **no content for the first 600ms.** The silence is intentional.

CTA doodle-arrow: `come with me →`

---

### Page 2 — `/us` The Polaroids

Two polaroids (`her-1`, `her-2`), scattered at different rotations, overlapping slightly. Around them, doodle arrows pointing at them with `Caveat` margin notes.

Notes (annotate the photos, don't caption them generically):
- an arrow to one: `this face. this exact face.`
- an arrow to the other: `i still think about this day`

A hand-drawn frame doodle loosely circles the whole cluster.

Hover/tap a polaroid: it lifts, straightens, and a small `blush` heart pops beside it.

Headline above, `Cormorant`, italic: *Some days I keep on purpose.*

---

### Page 3 — `/why` Reasons

`her-3` as a polaroid on the right, tilted.

Left: a numbered list — but **hand-numbered in `Caveat`**, not a UI list. Each reason on its own small torn paper strip, each with a slightly different rotation. Reasons reveal one at a time on scroll.

Write 5 reasons. Make them **specific and small**, not grand. Grand is cheap; specific is devastating. Examples of the register I want (write your own in this voice):

- `the way you say my name when you're half asleep`
- `you argue with movie characters out loud`
- `you make ordinary Tuesdays feel like something`

Doodle stars scatter between the strips.

Headline: *Reasons, in no particular order.*

---

### Page 4 — `/sky` THE HIDDEN MOON ⭐

**This is the first big moment. Get it right.**

#### The setup
The page is night sky and **clouds**. Layered, soft, translucent cloud shapes — SVG or CSS gradient blobs, `velvet` and `midnight`, slowly drifting horizontally at different speeds (parallax, 3 layers). It looks like a quiet, cloudy night. Beautiful, but nothing seems to be happening.

Small `Caveat` note taped in the corner, deliberately understated — the only hint:

> `look closer. it's in there somewhere.`
> `(pinch to zoom. i mean it.)`

#### The mechanic
The moon is **rendered but effectively invisible at 1× zoom**: it sits *behind* the cloud layers, at `opacity: 0.04`, small, and its position is off-center (roughly 62% left, 34% top — not where she'd look first).

The page listens for a **zoom level**, tracked as state `zoom` (from `1` to `3`):
- **Mobile:** two-finger pinch gesture on the page container. Handle `touchstart`/`touchmove` with two touch points, compute distance ratio.
- **Desktop:** `ctrl + scroll` **and** a visible zoom control (a hand-drawn `+` doodle button) so she cannot possibly miss it. Also support trackpad pinch (which fires `wheel` with `ctrlKey: true`).
- `preventDefault()` on these so the browser's native zoom doesn't hijack it. Set `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">`.

Apply the zoom as a `transform: scale(zoom)` on the sky container, with `transform-origin` following the pinch midpoint (or cursor).

#### The reveal
As `zoom` passes **1.6**, interpolate:
- Cloud layers → `opacity` drops toward `0.25`, and they drift apart
- Moon → `opacity` rises from `0.04` toward `1`
- Moon gets a `starlight` glow (`filter: drop-shadow`), soft, growing

At `zoom >= 2.2`, the moon is fully revealed and **text appears on/beside it**, in `Caveat`, handwritten, drawing on stroke-by-stroke:

> **`what are you doing here?`**

Then, after a `1200ms` beat, a second line fades in below it, smaller:

> `…i was hoping you'd find me.`

The moon should have a face — the barest one. Two dot eyes and a tiny curved line. Hand-drawn. Not a cartoon. It should feel like a small secret, not a mascot.

Once found, the moon **stays found** — persist `hasFoundMoon` in state (and `sessionStorage`) so it doesn't reset if she zooms back out. When she zooms out after finding it, the moon stays visible, just small — now she knows it's there.

Unlock the CTA arrow only **after** she finds it. Before that, the bottom of the page just says, in `Caveat`: `not yet. keep looking.`

#### Accessibility fallback
If `prefers-reduced-motion` is on, or if no pinch/zoom event fires within **45 seconds**, gently fade in a doodle-arrow pointing at the moon's location with the note: `psst — here.` Never let her get stuck. Being stuck is not romantic.

---

### Page 5 — `/letter` The Letter

`her-4`, small, taped in the top-right corner of a large `parchment` sheet. The sheet fills the viewport — this is a real letter.

Body in `Karla`, generous line height (`1.8`), max-width `60ch`. Ruled-paper lines drawn faintly behind the text (`blush` at 8% opacity).

Write the letter. **4 short paragraphs, max.** No clichés — no "you complete me," no "you're my everything." Write like a person who has actually loved someone for a while and is bad at saying it out loud, which is why he built a website. Slightly awkward is more honest than polished.

Structure I want:
1. Admit that you're not good at this
2. One specific memory (leave a `[FILL: a specific memory]` marker — I'll write this myself)
3. What she changed
4. The turn: *so I built you a sky*

Sign off in `Caveat`, larger, like real handwriting.

The text reveals **line by line as she scrolls**, like it's being written.

---

### Page 6 — `/wish` The Wish

`her-5` as a polaroid, centered, small.

Above it: a single unlit candle (SVG, hand-drawn feel).

`Caveat` instruction: `close your eyes. make it. i'll wait.`

A `hold to make a wish` interaction: she presses and holds anywhere. As she holds, the candle **lights**, and stars in the background **intensify and drift toward the center**, converging on the candle over `3 seconds`. A progress ring (hand-drawn, wobbly) fills around the candle.

At completion: the candle flame flares, a burst of `starlight` particles, and text in `Cormorant`:

> *Whatever you wished for —*
> *I hope I'm somewhere in it.*

Then the CTA unlocks: `one more thing →`

If she releases early, the candle dims and it resets, gently. No punishment, no error state.

---

### Page 7 — `/cake` THE CAKE ⭐

**This is the finale. It has to land.**

#### The scene
`her-6` sits taped at the top of the page — a polaroid, with `Caveat`: `the birthday girl.`

Center stage: a **cake**, built as SVG. Not a clipart cake. Hand-drawn, layered, warm:
- Two tiers, `parchment` and `blush`
- Rosewood frosting drips along the top edge — irregular, hand-drawn curves
- Small `starlight` stars piped onto the frosting
- Lit candles on top (reuse the flame from page 6)
- It sits on a `parchment` plate with a hand-drawn wobbly outline

Behind it, the same starfield. Always the same sky.

#### The knife
A knife (SVG — a simple, elegant, hand-drawn blade with a `rosewood` handle) **follows the cursor** on desktop and the **finger** on touch. It should have slight rotation lag — it swings a little as it moves, like real weight. Use a spring (`framer-motion`'s `useSpring`, low stiffness, so it trails and settles).

Hide the native cursor over the cake area (`cursor: none`). The knife *is* the cursor.

`Caveat` note beneath the cake: `go on. cut it.`

#### The cut
Track a **drag gesture** across the cake:
- `pointerdown` → start recording a path
- `pointermove` → record points, and draw a live `rosewood` **cut line** trailing the blade (fading tail)
- `pointerup` → evaluate

**Valid cut** = the recorded path crosses the cake's bounding box and spans at least **60% of the cake's width or height**. Compute the entry and exit points on the cake's bounds. Roughly straight is fine — she is not a surgeon. Be generous with the tolerance. A cut that *almost* works and doesn't is a small heartbreak; make it work.

**On a valid cut:**
1. A thin `starlight` flash along the cut line — the blade catches the light
2. The cake **splits into two halves along the actual cut line she drew** (not a preset line). Implement by rendering the cake SVG twice, each masked by one half-plane derived from her cut vector (`clipPath` with a polygon computed from the cut line extended past the bounds).
3. The two halves **separate and fall away** — rotate outward, translate apart, drop slightly, with easing. `700ms`. Physical, not floaty.
4. Candles blow out. Two small smoke wisps curl up (hand-drawn, animating).
5. From behind where the cake was, **light**: a burst of `starlight` particles rising like the stars are coming loose, drifting up into the real starfield behind — the particles should visually merge into the persistent sky. **The cake becomes the sky.** This is the payoff of the whole site.

**On an invalid cut:** the knife just passes through. Nothing breaks. Nothing scolds her. After 3 failed attempts, the `Caveat` note quietly changes to: `all the way across, my love.`

#### The final message
After the cake falls away, revealed underneath, on `parchment`, in `Cormorant`:

> *Happy birthday.*
> *Every star up there was already there —*
> *but I never looked up until you.*

And in `Caveat`, last line, smallest:

> `— [MY NAME]`

*(Leave `[MY NAME]` as a marker. I'll fill it.)*

Then: the starfield **slowly brightens** across the whole page, and the shooting star frequency increases. The site ends by giving her the sky.

No "restart" button on this page. It ends. Let it end.

#### Mobile
Everything above must work on touch. The knife follows the finger. The cut is a swipe. **Test this on a phone — she will open it on a phone.** `touch-action: none` on the cake container so the browser doesn't steal the swipe for scrolling.

---

## 6. Build Order — STOP AFTER EACH PHASE

### Phase 1 — Foundation
- Vite + React + TS + Tailwind + Router set up
- `tailwind.config.js` with the exact color tokens above
- Fonts loaded via `@fontsource`
- `<Starfield />` component: canvas, 150 stars, 3 depth layers, twinkle, shooting star, `prefers-reduced-motion` support
- Root layout: starfield fixed behind, `<Outlet />` above it
- 7 empty routes that render their name
- Page transition wrapper (Framer Motion)
- **Verify:** the starfield persists visually across route changes. If it flickers or remounts, fix it before moving on.

**→ STOP. Show me the starfield and the route skeleton.**

### Phase 2 — Scrapbook component kit
Build reusable, then use everywhere:
- `<PaperCard>` — parchment, random tilt, shadow, irregular radius
- `<WashiTape>` — placeable on any corner, two color variants
- `<Polaroid>` — image + parchment frame + `Caveat` caption + hover lift
- `<Doodle>` — SVG wrapper with the draw-on stroke animation
- A small doodle library: heart, arrow, star, squiggle, underline, circle-frame
- `<DoodleArrowCTA>` — the "next page" affordance
- `<ProgressStars>` — the 7-star bottom-left tracker

**→ STOP. Show me the component kit on a demo page.**

### Phase 3 — Pages 1, 2, 3
The Arrival, The Polaroids, Reasons. Use the kit. Write the copy in the voice specified.

**→ STOP.**

### Phase 4 — Page 4: THE HIDDEN MOON
The whole page. Pinch, ctrl+scroll, zoom control button, cloud parallax, moon reveal interpolation, the handwritten line, the persistence, the 45s fallback hint.

**Test the pinch on an actual phone viewport before you tell me it's done.**

**→ STOP. This one I want to try myself before you continue.**

### Phase 5 — Pages 5, 6
The Letter, The Wish. Scroll-reveal writing effect. Hold-to-wish with star convergence.

**→ STOP.**

### Phase 6 — Page 7: THE CAKE
The SVG cake, the spring-follow knife, the drag path tracking, the dynamic `clipPath` split along her actual cut line, the fall, the smoke, the particle burst merging into the starfield, the final message.

This is the hardest page. Take your time. The cut must feel **physical**.

**→ STOP.**

### Phase 7 — Polish & Ship
- Responsive pass: **test every page at 390px wide.** She is on a phone.
- Lighthouse: performance > 90
- Image compression, lazy loading
- `prefers-reduced-motion` verified on every page
- Keyboard focus visible
- **Open Graph meta tags** — when she gets the link in WhatsApp, the preview should say `happy birthday 🤍` with a nice image. This matters. It's the first thing she sees.
- `vercel.json` with the SPA rewrite:
  ```json
  { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
  ```
- Deploy instructions for Vercel (see below)

**→ STOP. Ship it.**

---

## 7. Deployment (she just gets a link)

I don't want to run a dev server. Give me the exact steps:

1. Push the repo to GitHub
2. vercel.com → **Add New → Project** → import the repo
3. Framework preset: **Vite** (auto-detected). Build: `npm run build`. Output: `dist`
4. **Deploy**
5. Copy the `*.vercel.app` URL → send to her

Also give me the fallback: `npx vercel --prod` from the project folder, in case I'd rather do it from the terminal.

**Confirm before shipping:** the link opens correctly on iOS Safari and Android Chrome. Test the pinch-zoom on page 4 and the swipe-cut on page 7 on a real phone.

---

## 8. Rules

- **Ask me before inventing anything personal.** Names, dates, memories, inside jokes. Leave `[FILL: ...]` markers instead. A wrong detail is worse than a blank.
- **Never use pure white or pure black.**
- **No emojis in the UI** except where I've explicitly written one. The doodles are the warmth.
- **No confetti.** No balloons. No `🎉`. This is not a party popper, it's a night sky.
- **Restraint.** The starfield and the two big moments carry this. Everything else stays quiet. If you're deciding whether to add one more animation — don't.
- Every page must work on a **390px phone**, one-handed, in bed, at midnight. That is the actual use case.

Start with **Phase 1**. Stop when it's done.
