# Finance Tracker — landing page spec (Option D)

Build the landing page for the Next.js app from this spec. `option-d-landing.dc.html` is the reference source with the exact markup and inline styles. It's a design-tool file, so port it to React components and keep the values below. Don't copy its `<x-dc>`, `<helmet>`, `<sc-for>` or `{{ }}` syntax.

## Images and assets

The page uses **no image files**. Everything is built with code:
- **Logo:** a text wordmark, not an image. See "Logo" below.
- **Net-per-month chart:** an inline SVG line plus an area path (in the source).
- **Product preview, bar chart and category bars:** HTML/CSS boxes driven by small data arrays (in the source's script block).
- **Icons:** none.

## Fonts (Google Fonts)

| Role | Family | Weights | Use |
|---|---|---|---|
| Text and headings | Bricolage Grotesque (optical size axis 12–96) | 400, 600, 800 | All text |
| Numbers | DM Mono | 400, 500 | Every amount, percentage, month label and step number. Use `font-variant-numeric: tabular-nums` |

Load them with `next/font/google`:
```ts
import { Bricolage_Grotesque, DM_Mono } from "next/font/google";
const sans = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "600", "800"], variable: "--font-sans" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });
```

## Colours

| Token | Hex | Use |
|---|---|---|
| `navy` | `#0F1E33` | Main text, headings, outline-button border, thick section rules |
| `background` | `#FFFFFF` | Page and card background |
| `text-secondary` | `#3F3F46` | Body paragraphs, secondary amounts |
| `text-muted` | `#52525B` | Nav links, small labels, KPI captions |
| `text-subtle` | `#71717A` | Second line of headlines, axis labels, meta text |
| `green` (primary / income) | `#0B6B57` | Primary buttons (white text), links, income amounts, income bars |
| `green-hover` | `#08503F` | Link and button hover |
| `gold-logo` | `#A8771F` | "Tracker" in the logo, net trend line |
| `gold-text` | `#8A6216` | Small gold text: net KPI value, step labels "01 / TRACK" |
| `gold-fill` | `rgba(168,119,31,0.12)` | Area under the net trend line |
| `red` (expense) | `#B4463F` | Expense bars, category bars, negative change |
| `border` | `rgba(15,30,51,0.10)` | Card borders and dividers inside the product preview |
| `border-strong` | `rgba(15,30,51,0.12)` / top edge `rgba(15,30,51,0.22)` | Product preview frame |
| `row-divider` | `rgba(15,30,51,0.08)` | Rows in the transaction list |
| `active-bg` | `rgba(15,30,51,0.06)` | Active sidebar item in the preview |
| `shadow` | `0 40px 100px -40px rgba(15,30,51,0.22)` | Product preview card |

On white, every text colour meets WCAG AA. Keep the gold small text at `#8A6216`, because the lighter `#A8771F` is only for large text and lines.

## Type scale

| Element | Size | Line height | Letter spacing | Weight | Colour |
|---|---|---|---|---|---|
| Logo | 22px | — | -0.03em | 800 | navy, "Tracker" in `gold-logo` |
| H1 (hero) | `clamp(52px, 7.5vw, 108px)` | 0.95 | -0.05em | 800 | navy; second line `text-subtle` |
| H2 (section) | `clamp(36px, 5vw, 64px)` | 1 | -0.04em | 800 | navy; second line `text-subtle` |
| H2 (final CTA) | `clamp(44px, 7vw, 104px)` | 0.95 | -0.05em | 800 | navy |
| H3 (feature title) | 28px | — | -0.02em | 600 | navy |
| Hero paragraph | 21px | 1.5 | — | 400 | `text-secondary` |
| Feature paragraph | 18px | 1.55 | — | 400 | `text-secondary` |
| Step label (mono) | 14px | — | — | 400 | `gold-text` |
| Nav link | 16px | — | — | 400 | `text-muted` |
| Footer | 15px | — | — | 400 | navy |
| KPI value (mono) | 28px | — | — | 400 | navy (net in `gold-text`) |

## Buttons

All buttons are pills (`border-radius: 999px`), with a minimum height of 44px.
- **Primary:** `green` background, white text, 600 weight. Header: 16px, padding 12×20. Hero and CTA: 17px, padding 16×26–28.
- **Outline:** transparent background, navy text, `1.5px solid navy` border, 17px, 600 weight.
- **Text link (Log in):** navy, 16px, no underline, padding 12×14.

## Layout

- Content max width is **1200px**, centred, with 24px side padding.
- Vertical rhythm: hero top padding 96px, product preview 72px below the CTAs, features section 144px top padding, final CTA 160px top and 144px bottom.
- Feature columns: 3 columns (each `flex: 1 1 320px`) between `1.5px solid navy` top and bottom rules, with `1.5px` navy rules between columns. No rounded box.
- Footer: `1.5px solid navy` top border.
- Everything wraps on narrow screens (flex-wrap). Headings shrink through `clamp()`.

## Sections (in order)

1. **Header:** logo · "Features" link (`#features`) · Log in + Sign up.
2. **Hero:** H1 "Know where your money goes." / "Then tell it where to go."; the paragraph; "Start tracking free" (primary) + "Explore features" (outline).
3. **Product preview:** a mock dashboard with a sidebar (Dashboard, Transactions, Categories, Reports, Settings), the month heading "November 2026", a Month / 6 months / Year toggle, three KPIs, a net-per-month line chart and top categories.
4. **Features** (`id="features"`): H2 "Built for the monthly check-in." / "Five minutes, full picture."; 01 Track, 02 Analyze, 03 Overview.
5. **Final CTA:** "Close the month with clarity." + "Start tracking free".
6. **Footer:** "© 2026 Finance Tracker".

## Sample numbers in the preview (they're consistent, so keep them together)

- KPIs: Net **$4,110.00** (+3.3% vs Oct), Income **$10,950.00** (+2.3% vs Oct), Expenses **$6,840.00** (+1.8% vs Oct, in red).
- Net per month, Jun–Nov: 2,650 · 2,380 · 3,220 · 2,890 · 3,980 · 4,110.
- Income / expense per month, Jun–Nov: 9,800/7,150 · 9,800/7,420 · 10,200/6,980 · 10,200/7,310 · 10,700/6,720 · 10,950/6,840.
- Top categories: Housing $2,650 · Groceries $1,120 · Dining out $830 · Transport $735 · Utilities $525.
- Category shares: Housing 39% · Groceries 16% · Dining out 12% · 5 more 33%.
