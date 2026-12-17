# Miss G Curls & Braids — website

One-page booking site for a Detroit-area braids & curls stylist. An SE|Design Studio pilot.

**Stack:** Vite + React 18, GSAP + ScrollTrigger (scroll and ambient motion), Framer Motion (section fade-ins and splash), plain CSS. Deploys as a static site on Vercel.

## Run it

```bash
cd miss-g
npm install
cp .env.example .env      # then paste your Web3Forms access key
npm run dev               # http://localhost:5173
npm run build             # production build in dist/
```

## Edit content: one file

Everything a client sees lives in **`src/data/site.js`**: tagline, services (names, descriptions, prices, times), gallery images, about text, contact info, section headings. Nothing else needs to change for a content update.

**Swapping in real photos**

1. Drop the image into `public/images/` (e.g. `public/images/gallery-1.jpg`).
2. In `site.js`, set that item's `src` to `"/images/gallery-1.jpg"` and write a real `alt`.
3. Keep the aspect ratios: gallery and about photos are **4:5** (portrait, e.g. 1080×1350). The hero image is **16:9** (e.g. 1600×900). Images are cropped to fit with `object-fit: cover`, so slightly-off ratios are fine.

While `src` is `null`, the `Placeholder` component shows a branded tile (wave icon + label) at the final size, so the layout does not shift when real photos land.

## Animations

All GSAP animations live next to the component they belong to and run through `motionOK()` in `src/lib/gsap.js`. Visitors whose device is set to reduce motion get a still, fully visible page.

| Where | What it does |
| --- | --- |
| Splash | Wave symbol fades in, then out (Framer Motion). Once per visit. |
| Hero wordmark | Wipes on left to right after the splash. |
| Hero shapes | Blobs slowly drift and rotate; flowing lines sway; both parallax on scroll. |
| Hero photo | Drifts gently inside its frame as the page scrolls. |
| Service band | Endless scroll of service names under the hero. Slows on hover. Built from `site.services`. |
| Header | Frosts and gains a shadow after scrolling 80px. |
| Section accents | Script words ("the menu", "recent work"…) rise in letter by letter. |
| Prices | Count up from 0 when the cards scroll into view. Screen readers get the final price. |
| Gallery and about photos | Start slightly zoomed in and settle as they scroll into view. |

## Booking form (Web3Forms)

The form sends requests to Web3Forms, which emails them to Miss G. Logic lives in `src/lib/submitBooking.js`.

1. Go to web3forms.com, enter the email that should receive bookings, and copy the access key it sends.
2. Locally: put it in `.env` as `VITE_WEB3FORMS_ACCESS_KEY` (see `.env.example`).
3. On Vercel: Settings → Environment Variables → add `VITE_WEB3FORMS_ACCESS_KEY` for Production and Preview, then **redeploy**. The key is baked in at build time, so it won't take effect until the next deploy.

The access key is designed to be public, so it's fine that it ends up in the site's code.

Each email arrives from "Miss G Curls & Braids" with the subject "New booking request from {name}". Fields: `name`, `phone`, `service`, `preferred_time_1`, `preferred_time_2`, `preferred_time_3` (optional), `notes` (optional), and the hair photo as `attachment` (optional).

**Photo uploads need Web3Forms Pro.** Single files up to 5MB; the photo is compressed in the browser to under 2MB first. On the free plan the site still works: if Web3Forms rejects a request because of the photo, the form resends it without the photo, shows the normal confirmation, and asks the client to DM the photo on Instagram.

**Formspree instead?** Leave `VITE_WEB3FORMS_ACCESS_KEY` unset and set `VITE_FORM_ENDPOINT` to the Formspree endpoint. If both are set, Web3Forms is used.

If neither is set, the form shows a friendly "not connected yet" message pointing to Instagram and the phone number.

## Fonts (Adobe Fonts)

In `index.html`, replace `PASTE_KIT_ID` in the Typekit stylesheet URL with the kit ID from fonts.adobe.com. The kit must include **Caflisch Script Pro** (`caflisch-script-pro`) and **Myriad Pro** (`myriad-pro`). Until the kit is set, the site falls back to system fonts.

Caflisch Script is used only for the short accent words above section titles (set in `site.js` → `sections`). Everything else is Myriad Pro.

## Brand assets

- `public/brand/wordmark.svg` and `public/brand/wave-icon.svg` — vector logos, painted through CSS masks so they take any brand color.
- `public/favicon.svg`, `public/apple-touch-icon.png`, `public/og-image.png` — favicon and share image.
- `brand/` — source PNGs (guidelines, lockups) plus copies of the SVGs.

### Contrast rules (WCAG AA, measured)

| Pair | Ratio | Use |
| --- | --- | --- |
| Cream `#DDC5A3` on deep `#291E26` | 9.6 | Body text on dark sections |
| Cream on plum `#34271F` | 8.7 | Body text on dark sections |
| Deep on cream | 9.6 | Body text on cream sections |
| Deep on copper `#B47446` | 4.2 | Buttons only, bold ≥ 19px (large-text AA) |
| Copper on deep/plum | 4.2 | Script accent words only, ≥ 24px |
| Copper on cream / cream on copper | 2.3 | **Never for text** |

Error text uses `#8B1A1A` on cream (5.6:1). Placeholder labels are always a deep chip with cream text so they pass on both copper and cream tiles.

## Deploy on Vercel

This folder lives inside a larger repo, so in the Vercel project set **Root Directory** to `miss-g`. Framework preset: Vite. Build command `npm run build`, output `dist`. Add `VITE_WEB3FORMS_ACCESS_KEY` under Environment Variables.
