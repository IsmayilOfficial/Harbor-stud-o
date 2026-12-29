import fullReadme from '../../README.md?raw';

export interface SellerDoc {
  id: 'readme' | 'license' | 'changelog' | 'social';
  filename: string;
  label: string;
  description: string;
  content: string;
}

const LICENSE_CONTENT = `# Harbor Studio Commercial License Agreement

Copyright (c) 2026 Ismayil Tahmazov (https://github.com/IsmayilOfficial)

## 1. Starter Kit ($0 — Personal Study)
Granted free of charge for personal learning, portfolio exploration, and private experimentation. Commercial resale, client delivery, or redistribution of unmodified source code is not permitted under Starter.

## 2. Pro License ($49 — Freelance & Commercial)
Grants one (1) developer a perpetual, non-exclusive license to use, modify, and ship Harbor Studio components and the combined site in unlimited personal and client end-products.

Permitted:
- Unlimited personal websites and paid client builds
- Modifying colors, layout, copy, and components
- Lifetime access to future minor and major updates

Not Permitted:
- Reselling or redistributing the kit as a competing UI kit or template
- Sharing raw source files publicly in open-source repositories

## 3. Agency License ($149 — Teams & SaaS)
Includes all Pro rights for up to ten (10) developer seats within one organization, plus permission to include Harbor Studio UI patterns inside commercial SaaS applications offered to end users.

## Support & Inquiries
Author: Ismayil Tahmazov
GitHub: https://github.com/IsmayilOfficial
`;

const CHANGELOG_CONTENT = `# Changelog — Harbor Studio

All notable releases of Harbor Studio (React 19 + TypeScript + Tailwind CSS v4).

## v1.3.0 — 2026-12-29
### Added
- Streamlined top-level navigation tabs: Home, Demos, Launch Kit, and Pricing.
- Global Cmd/Ctrl + K Command Palette to jump between views, all 15 projects, currency, and theme controls.
- Full Theme Token Customizer with live accent color, radius scale, WCAG contrast readout, and Tailwind v4 CSS export.
- Multi-currency pricing switcher (USD, EUR, GBP, AZN) and localStorage demo order history.
- Downloadable Seller Kit documentation bundle (README.md, LICENSE.md, CHANGELOG.md, LAUNCH_POSTS.md).
- In-app README preview synced directly from the repository README.md file.

## v1.2.0 — 2026-12-29
### Added
- Launch Kit section featuring interactive 5-chapter walkthrough tour player and playback controls.
- Screenshots gallery with keyboard-navigable lightbox modal.
- Five-role executive brief including an interactive Finance Manager revenue modeler.
- Creator attribution for Ismayil Tahmazov (github.com/IsmayilOfficial) across storefront, README, and receipts.

## v1.1.0 — 2026-12-29
### Added
- Combined all 15 projects into one cohesive Harbor Studio storefront experience.
- Commercial pricing tiers (Starter $0, Pro $49, Agency $149) with HARBOR20 promo code checkout modal.

## v1.0.0 — 2026-12-29
### Added
- Initial conversion of all 15 john-smilga/javascript-basic-projects into strict TypeScript React components.
- Overview grid with hash routing, search, category filters, and localStorage completion/bookmark tracker.
- Side-by-side Vanilla JS vs. React code diffs with copy buttons.
`;

const LAUNCH_POSTS_CONTENT = `# Launch Copy Kit — Harbor Studio
Prepared for Ismayil Tahmazov (https://github.com/IsmayilOfficial)

---

## 1. Product Hunt Post

**Tagline:** 15 classic JS projects rebuilt as a sellable React 19 & TS UI kit

**First Comment:**
Hey Product Hunt! I rebuilt all 15 classic JavaScript basic projects into one production-ready React 19, TypeScript, and Tailwind CSS v4 kit — Harbor Studio.

What's inside:
- Unified commercial website with live Theme Token Customizer
- Dedicated Learning Hub with hash routing & local progress tracking
- Side-by-side Vanilla JS vs. React code diffs (copyable)
- Upgraded demos: WCAG Color Flipper, custom-date Countdown, 12-item Menu, CRUD Grocery Bud with export
- Ready-to-ship Launch Kit: walkthrough tour, multi-currency pricing, README, LICENSE & CHANGELOG

Use promo code HARBOR20 for 20% off Pro ($49) or Agency ($149).
Check out the code & updates: https://github.com/IsmayilOfficial

---

## 2. LinkedIn Announcement

I just shipped Harbor Studio — turning the 15 classic JavaScript basic projects into a cohesive, TypeScript-strict React 19 & Tailwind CSS v4 product kit.

Instead of leaving 15 disconnected folders on GitHub, I wanted to show how senior frontend architecture brings them together:
- Full design system with live Tailwind v4 token export
- WCAG 2.1 contrast math built directly into the Color Flipper
- Side-by-side Vanilla JS vs. React code diffs for developers leveling up
- Multi-currency storefront (USD, EUR, GBP, AZN) + complete Seller Kit docs

Explore the free Starter Kit or grab a commercial license with code HARBOR20 (20% off):
https://github.com/IsmayilOfficial

---

## 3. X / Twitter Launch Thread

1/ I rebuilt all 15 classic JavaScript basic projects into a single production-grade React 19 + TypeScript + Tailwind v4 UI kit: Harbor Studio.

Live demos, side-by-side code diffs, theme token export, and commercial licensing included.

2/ Highlights inside:
- Color Flipper with live WCAG contrast & CSS/JSON export
- 12-item filterable Menu (dietary, sort, search)
- Grocery Bud CRUD with quantities, categories & Markdown export
- Countdown Timer with custom date picker
- Cmd/Ctrl+K command palette

3/ Built for developers who want clean patterns they can actually ship — plus Starter ($0), Pro ($49), and Agency ($149) licensing with code HARBOR20 for 20% off.

Follow along: https://github.com/IsmayilOfficial
`;

export const SELLER_DOCS: readonly SellerDoc[] = [
  {
    id: 'readme',
    filename: 'README.md',
    label: 'README.md',
    description: 'Synced directly from the repository root README.md file.',
    content: fullReadme,
  },
  {
    id: 'license',
    filename: 'LICENSE.md',
    label: 'LICENSE.md',
    description: 'Clear Starter, Pro, and Agency commercial license terms.',
    content: LICENSE_CONTENT,
  },
  {
    id: 'changelog',
    filename: 'CHANGELOG.md',
    label: 'CHANGELOG.md',
    description: 'Structured release notes across versions v1.0.0–v1.3.0.',
    content: CHANGELOG_CONTENT,
  },
  {
    id: 'social',
    filename: 'LAUNCH_POSTS.md',
    label: 'Launch Copy',
    description: 'Ready-to-publish copy for Product Hunt, LinkedIn, and X.',
    content: LAUNCH_POSTS_CONTENT,
  },
];
