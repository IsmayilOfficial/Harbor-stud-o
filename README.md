# Harbor Studio — 15 React & TypeScript Basic Projects (Commercial UI Kit)

Built and maintained by **Ismayil Tahmazov** ([github.com/IsmayilOfficial](https://github.com/IsmayilOfficial)).

Harbor Studio transforms all 15 classic JavaScript basic projects into a **unified, production-grade React 19 + TypeScript + Tailwind CSS v4 website and interactive learning hub**—complete with side-by-side Vanilla JS vs. React code diffs, local progress tracking, real-time WCAG contrast math, dual-theme Light/Dark mode, and a ready-to-customize licensing storefront.

---

## Live Product Surfaces

1. **All-in-One Commercial Website (`#site`)**
   Combines all 15 patterns inside one cohesive storefront experience: sticky responsive navbar with scroll spy, slide-out directory drawer, ambient hero with live accent flipper, featured carousel slider, 12-item filterable menu, tabbed story, custom countdown timer, guest reviews, party-size counter linked to the reservation modal, persistent Grocery Bud checklist, copy generator, FAQ accordion, **Interactive Walkthrough Tour**, **Screenshots Gallery**, **Executive Launch & Revenue Modeler**, and **Pricing / Demo Checkout**.
2. **Interactive Learning Hub (`#overview`)**
   Visual overview grid of all 15 projects with search, category filters, completion/bookmark tracking saved to `localStorage`, and deep-linkable hash URLs (`#01-color-flipper` through `#15-slider`).
3. **Side-by-Side Code Comparisons (`Code & notes`)**
   Every project includes a copyable **Vanilla JS (`app.js`) vs. React + TypeScript (`.tsx`)** comparison, layout toggle (Side-by-side / Stacked), original concepts, React highlights, and hooks summary.

---

## Included Projects (01–15)

| # | Project | Category | Key React / TypeScript Features |
|---|---------|----------|---------------------------------|
| 01 | Color Flipper | State & Events | Simple/Hex modes, live **WCAG 2.1 contrast ratio**, `localStorage` saved palette, CSS variable & JSON export |
| 02 | Counter | State & Events | Configurable step size (`±1`, `±5`, `±10`), keyboard shortcuts (`ArrowUp`, `ArrowDown`, `R`), semantic sign labels |
| 03 | Reviews | Data & Forms | 6 typed profiles, star ratings, circular navigation, non-repeating Surprise Me, dot indicators |
| 04 | Navbar | UI Patterns | Animated CSS grid-row collapse, live Desktop/Mobile preview switcher, `aria-expanded` |
| 05 | Sidebar | UI Patterns | Scoped slide-out drawer, backdrop click & `Escape` dismissal, active route state |
| 06 | Modal | UI Patterns | Accessible `role="dialog"` overlay, backdrop dismissal, confirmation state |
| 07 | Questions | UI Patterns | Single-open vs. Multi-open FAQ accordion, smooth grid-row transitions |
| 08 | Menu | Data & Forms | 12 dishes, dynamic category counts, dietary filter (`Vegetarian`, `Gluten-Free`), search, sort, tabular prices |
| 09 | Video | Media & Motion | Compositor-only Ken Burns motion, Play/Pause switch, replayable preloader veil |
| 10 | Scroll | Media & Motion | Ref-scoped passive scroll spy, sticky header surface shift, smooth jump links, back-to-top |
| 11 | Tabs | UI Patterns | Typed `TabId` union, full ARIA `tablist`/`tab`/`tabpanel`, Left/Right keyboard arrows |
| 12 | Countdown Timer | Media & Motion | Live `setInterval` with cleanup, **custom `datetime-local` picker**, editable title, test presets |
| 13 | Lorem Ipsum | Data & Forms | Controlled form (1–9 paragraphs), validation notice, 3 copy themes, one-click copy |
| 14 | Grocery Bud | Data & Forms | Full CRUD, **quantities**, **aisle categories**, category filter, clear checked/all, `localStorage`, Markdown/JSON export |
| 15 | Slider | Media & Motion | GPU-composited `translateX` carousel, wrap-around controls, dots, optional auto-play |

---

## Screenshots & Visual Assets

All visual media is bundled locally under `src/assets/images/` so deployments have **zero broken external image links**:

| Preview | Asset Path | Usage |
|---------|------------|-------|
| Hero & Countdown Hardware | `src/assets/images/hero_coastal_tech_1798533799188.jpg` | Ambient hero backdrop, Countdown prize, Tabs, Slider |
| Buttermilk Pancakes | `src/assets/images/menu_buttermilk_pancakes_1798533798613.jpg` | Menu showcase & Featured Slider |
| Diner Double Burger | `src/assets/images/menu_diner_burger_1798533798372.jpg` | Menu showcase & Featured Slider |
| Strawberry Milkshake | `src/assets/images/menu_berry_shake_1798533798685.jpg` | Menu showcase & Featured Slider |
| Team Portrait (Anna) | `src/assets/images/review_portrait_anna_1798533797606.jpg` | Reviews carousel |
| Team Portrait (Marcus) | `src/assets/images/review_portrait_marcus_1798533797022.jpg` | Reviews carousel |

> **Recommended GitHub captures:** Run the app locally (`npm run dev`), then record a 60–90s Loom/Screen Studio walkthrough and drop exported PNG screenshots into `/docs/screenshots/` to embed directly at the top of your repository.

---

## Guided Walkthrough Script (60–90 seconds)

| Timestamp | Chapter | What to Show |
|-----------|---------|--------------|
| `0:00 – 0:15` | Hero & Live Accent | Pause/play hero motion, flip the live accent color, show instant WCAG contrast readout. |
| `0:15 – 0:30` | Featured Slider & Menu | Swipe through the carousel, filter dishes by category/dietary tag, sort by price. |
| `0:30 – 0:45` | Countdown & Grocery Bud | Set a custom countdown date, add a grocery item with quantity/category, export Markdown checklist. |
| `0:45 – 1:00` | 15-Project Hub & Diffs | Click **Try code hub free**, filter projects, open **Code & notes** to show side-by-side Vanilla JS vs. React diffs. |
| `1:00 – 1:15` | Pricing & Checkout | Open **Pricing**, apply promo code `HARBOR20` (20% off), complete demo checkout, download license JSON receipt. |

---

## Licensing & Pricing

| License | Target Buyer | Price | Terms |
|---------|--------------|-------|-------|
| **Starter Kit** | Solo learners | **$0** | Free forever · Personal study & exploration |
| **Pro License** | Freelance builders | **$49** (one-time) | Unlimited personal & client sites · Lifetime updates |
| **Agency License** | Teams & studios | **$149** (one-time) | Up to 10 developer seats · SaaS redistribution · Lifetime updates |

*Promo code:* **`HARBOR20`** applies 20% off paid plans in the included demo checkout flow.

> **Going live with real payments:** The checkout modal runs client-side for demonstration and downloads a JSON license receipt. Connect **Stripe Checkout** or **Lemon Squeezy** webhook endpoints on a backend to collect real payments and issue authenticated license keys.

---

## Tech Stack

- **Framework:** React 19 (functional components & hooks)
- **Language:** TypeScript (strict `--noEmit` verification)
- **Styling:** Tailwind CSS v4 (`@custom-variant dark` class strategy)
- **Icons:** `lucide-react`
- **Bundler:** Vite 8

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Type-check & build for production
npm run lint
npm run build
```

---

## Author

**Ismayil Tahmazov**
GitHub: [https://github.com/IsmayilOfficial](https://github.com/IsmayilOfficial)

---

## License

Copyright © 2026 Ismayil Tahmazov. All rights reserved. Commercial usage requires a valid Pro or Agency license.
