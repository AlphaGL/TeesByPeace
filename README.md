# TeesByPeace — Cinematic Wholesale Landing Page

A premium, single-page static site for the @teesbypeace wholesale footwear/apparel
business. Pure HTML/CSS/JS — no backend, no build step. Drop it on Vercel, Netlify,
Cloudflare Pages, or any static host.

It's built to feel like a brand drop, not a static flyer: a full-screen video hero,
a cinematic auto-playing **video showcase carousel**, count-up stats, a nav that
fades from transparent to glass, and smooth scroll reveals throughout.

## Files
- `index.html` — the page
- `styles.css` — all styling
- `script.js` — curtain, nav-on-scroll, reveals, count-up stats, hero video, the showcase carousel, Instagram hydration
- `videos/` — drop your `.mp4` files here (see below)

## Videos (the cinematic part)
The hero and the showcase carousel play full-screen video. Until you add real
files, they show high-quality photos with a slow "film" zoom so it still looks
premium. Drop matching files into `videos/` and they take over automatically:

| File              | Where it plays                    |
|-------------------|-----------------------------------|
| `videos/hero.mp4` | big background video at the top   |
| `videos/show-1.mp4` … `show-5.mp4` | the 5 showcase carousel slides |

You don't need all of them — any missing file just keeps its placeholder photo.
Full instructions (file names, how to export your reels, compression tips) are in
`videos/README.txt`. Landscape 16:9 clips look most cinematic; keep them ~1080p and
a few MB so the page stays fast. They loop silently.

> Note: the videos can't be pulled off Instagram automatically (IG blocks downloads
> and its links expire). Since these are your own reels, export the originals you
> posted with and drop them in `videos/`.

## Before you send / go live — swap these
1. **WhatsApp number.** Search the code for `2348000000000` (appears in 3 places:
   two buttons in the Order section + the floating green button) and replace with
   the real business number in international format, no `+` or spaces.
   e.g. `https://wa.me/2348012345678?text=...`
2. **Prices.** The tier prices (₦19,000 / ₦180,000 / carton) are the sample rates
   from their posts. Confirm the real live numbers before the client sees it.
3. **Instagram handle.** Already set to `teesbypeace` — change if needed (2 links).

## The reels
The four reels you sent are embedded with Instagram's official embed:
- DNUBbBINeNw
- C-Dq8HHNu14
- DZwo90rtE3J
- DZwo4djNRzP

They render live (and play) in a real browser via `embed.js`. They will NOT show
in a local file-preview screenshot or if opened with `file://` — view over `http`
(any host, or `python3 -m http.server`) to see them.

To swap a reel: edit the `data-instgrm-permalink` URL in the `.reel-grid` section
of `index.html` to point at a different public reel.

## Deploy (fastest)
- **Vercel:** drag the folder into vercel.com, or `vercel` from the CLI.
- **Netlify:** drag the folder onto app.netlify.com/drop.
- **Cloudflare Pages:** connect a repo or upload the folder.

Then point the paid domain at it.

## Notes
- Fully responsive (down to small phones), keyboard-focusable, respects
  reduced-motion.
- No real images are bundled — the page leans on the live IG reels for product
  visuals. If you want a static product grid too, add an image gallery section and
  drop real product photos in (host them on Cloudinary, reference the URLs).
