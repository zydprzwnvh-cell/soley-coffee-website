# Soley Coffee Roasters — website

A one-page ordering site for **Soley Coffee Roasters**, a fictional small-batch roastery in Moka, Mauritius.
"Roasted at first light." Dark-roast editorial design: deep warm shadows, cream paper, chilli-orange action buttons, a hero film of a real coffee pour.

No build step, no framework, no dependencies: plain HTML, CSS and JavaScript. Open `index.html` in any browser.

## What's inside

| File | What it does |
|---|---|
| `index.html` | The page: hero, menu, roast days, story, Soley Club, footer, cart drawer, checkout and confirmation |
| `styles.css` | All styling — palette, type, layout, animation, phone/tablet breakpoints |
| `app.js` | Cart (saved in the browser), roast clock, menu filters, checkout validation, order confirmation |
| `brand/` | The brand guidelines one-pager — a web edition of the Volume 01 brand book, with the full PDF to download |
| `brand/index.html` + `brand.css` + `brand.js` | Idea, mark, colour (click a swatch to copy its hex), typography specimens, photography rules, voice, download band |
| `brand/Soley_Brand_Book.pdf` | The eight-page brand book itself, served straight from the site |
| `brand/img/` | Graded photographs and the book cover preview |
| `assets/video/` | The graded hero pour film (`soley-pour-1080.mp4`, `soley-pour-720.mp4`) and its poster frame |
| `assets/img/` | Six graded photographs |
| `assets/fonts/` | Gloock and Cormorant Garamond (SIL Open Font License, licence files included) |
| `assets/favicon.svg` | The "First Light" sun-and-horizon mark |
| `Previews/` | Screenshots of the finished site (desktop and phone) — not part of the live site |

## How ordering works

- Roast days are **Monday and Thursday at 6 am**. Order by **6 pm the night before**; delivery is the next morning (Tuesday or Friday).
- Delivery is **free over Rs 1,500**, otherwise **Rs 120**. Pickup at the roastery in Moka is free.
- The roast clock and countdown on the page are live — they always point at the next available roast.
- **Orders are simulated in the browser.** Nothing is sent anywhere and no payment is taken. Taking real orders would mean connecting a payment provider (Juice / MCB) and a delivery or email service.

## Run it locally

Just open `index.html` in a browser. Or serve the folder:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Hosting

- **Primary live site:** **<https://soley-coffee-website.pages.dev>** — Cloudflare Pages (project `soley-coffee-website`), published by direct upload (no build step). Pushing to GitHub does not update this address by itself.
- **Backup live site (auto-updates):** **<https://zydprzwnvh-cell.github.io/soley-coffee-website/>** — GitHub Pages from this repository's `main` branch. Every push to `main` publishes here automatically in about a minute.
- **Brand guidelines page:** **<https://soley-coffee-website.pages.dev/brand/>** (primary) and **<https://zydprzwnvh-cell.github.io/soley-coffee-website/brand/>** (backup). The full PDF downloads from `brand/Soley_Brand_Book.pdf` on both.
- **Source code:** GitHub — <https://github.com/zydprzwnvh-cell/soley-coffee-website> (branch `main`; repository root is this folder, minus `Previews/`).
- Two addresses, two different networks, same site — if one is blocked on an office or college wifi, the other should still open.
- **Orders are simulated** and nothing is stored on a server (see above).

## Publishing the brand page

The `/brand/` folder is ordinary static files — no build. After committing to `main`, GitHub Pages picks it up on its own. Cloudflare needs a direct upload:

```sh
T=/private/var/folders/5k/7wms2dhs00b6fplpvt4jkzcm0000gn/T/opencode
rm -rf "$T/deploy-site" && mkdir -p "$T/deploy-site"
git archive HEAD | tar -x -C "$T/deploy-site"
cd "$T/cf" && WRANGLER_HIDE_BANNER=true ./node_modules/.bin/wrangler pages deploy "$T/deploy-site" \
  --project-name soley-coffee-website --branch main --commit-dirty=false
```

## Credits

- **Fonts:** Gloock (Duarte Ferrari) and Cormorant Garamond (Christian Thalmann) — SIL Open Font License 1.1.
- **Hero film:** Mixkit — "Cup being filled with coffee in a coffee machine" (clip 41865), Mixkit Free License. Colour-graded for this project.
- **Photographs:** FoodiesFeed (CC0) and Burst by Shopify (free licence), colour-graded for this project.
- **Copy, prices, address and contact details** are invented for a concept brand. `hello@soley.mu`, `soley.mu` and `@soleycoffee` are placeholders, not registered services.
