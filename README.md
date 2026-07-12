# For You, Under Every Star

A 7-page interactive birthday site. Static (Vite + React + TypeScript + Tailwind +
Framer Motion). No backend, no database. She opens a link on her phone and scrolls.

The journey: **The Arrival → The Polaroids → Reasons → The Hidden Moon → The Letter
→ The Wish → The Cake.**

---

## Before you ship — one thing to review

- **The reasons** (`/why`) are drafts written in your voice. Read them in
  `src/pages/Reasons.tsx` and swap any that aren't true.

Your name (**Mudasir**), the letter (including the Centaurus / laces memory), and the
final cake message are all written in. Edit any of it in `src/pages/`.

---

## Run it locally (optional)

```bash
npm install
npm run dev      # http://localhost:5173
```

You don't need to run it to ship it — go straight to deploy.

---

## Deploy to Vercel (she just gets a link)

**The easy way (GitHub + Vercel dashboard):**

1. Push this folder to a new GitHub repo.
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Framework preset: **Vite** (auto-detected).
   Build command: `npm run build` · Output directory: `dist`.
4. Click **Deploy**.
5. Copy the `*.vercel.app` URL and send it to her.

**The fallback (from the terminal, no GitHub needed):**

```bash
npm i -g vercel        # once
vercel --prod          # from this folder; follow the prompts
```

`vercel.json` already contains the SPA rewrite so every route resolves to
`index.html`.

---

## Before you send it

- Open the link on **iOS Safari and Android Chrome**.
- Page 4 (**The Hidden Moon**): pinch-zoom to reveal the moon.
- Page 7 (**The Cake**): swipe the knife across the cake to cut it.
- The WhatsApp/iMessage preview shows `og.png` with the title **happy birthday 🤍**.
  If the preview image doesn't appear on some app, replace the three `og:image` /
  `twitter:image` values in `index.html` with the absolute deployed URL, e.g.
  `https://your-app.vercel.app/og.png`, and redeploy.

---

## Assets

Her photos live in `public/images/` as `her-1.jpg … her-6.jpg` (compressed).
To replace one, drop in a new file with the same name and redeploy.
