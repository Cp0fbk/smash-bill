# SmashBill — Master Design System (`MASTER.md`)

> **Visual Direction:** Minimalist Sports-Fintech (`Minimalism & Swiss Style` × Playtomic × FairFunds / Linear).
> **Source of Truth:** [globals.css](../../apps/web/src/app/globals.css) · [layout.tsx](../../apps/web/src/app/layout.tsx) · [components.json](../../apps/web/components.json)

---

## 1. Core Aesthetic Principles

1. **No Box-in-Box Clutter:** Page headers (`h1`, subtitle, primary CTA) sit **directly on the canvas** (`bg-background`) rather than inside extra wrapper cards. Keep card nesting shallow and borders hairline (`1px`, `border-border/80`).
2. **Restrained Shadows & Clean Radii:**
   - Cards (`--radius-block`): `1rem` (`16px`) with subtle `--shadow-block`.
   - Interactive tiles, buttons, inputs (`--radius-tile` / `--radius`): `0.625rem` (`10px`).
   - Status pills (`--radius-pill`): `9999px` — **maximum 1–2 badges per card**.
3. **Court-Side Legibility & Touch ergonomics:**
   - Every interactive control meets `min-h-[42px]`–`48px` (`[touch-action:manipulation]`), `cursor-pointer`, and visible `focus-visible:ring-2 focus-visible:ring-ring`.
   - All VND currency amounts use `font-mono whitespace-nowrap tabular-nums` so numbers and `₫` never wrap across lines.
4. **Vector Icons Only:** Use **`lucide-react`** exclusively (no raw emojis as structural UI icons; only the Google brand SVG on `/login`).

---

## 2. Color Tokens (Light & Dark Parity)

| Semantic Token | Light Mode (`:root`) | Dark Mode (`.dark`) | Usage |
| :--- | :--- | :--- | :--- |
| `--color-background` | `#fafafa` | `#09090b` | App canvas background |
| `--color-foreground` | `#09090b` | `#fafafa` | Primary headings & body text |
| `--color-card` | `#ffffff` | `#111114` | Elevated card & modal surfaces |
| `--color-secondary` | `#f4f4f5` | `#1c1c21` | Subtle tiles, secondary buttons, tabs list |
| `--color-muted` | `#e4e4e7` | `#27272a` | Progress tracks, muted dividers |
| `--color-muted-foreground` | `#71717a` | `#a1a1aa` | Subtitles, metadata labels |
| `--color-primary` | `#0060d0` | `#38bdf8` | Primary CTAs, active nav, key VND highlights |
| `--color-primary-hover` | `#004eb0` | `#0ea5e9` | Hover state for primary CTA |
| `--color-primary-soft` | `#eff6ff` | `rgba(56, 189, 248, 0.12)` | Soft badges, active nav pill, soft buttons |
| `--color-primary-foreground` | `#ffffff` | `#09090b` | Text/icons on `--color-primary` |
| `--color-accent-qr` | `#0284c7` | `#22d3ee` | VietQR & guest drop-in accents |
| `--color-success` | `#059669` | `#10b981` | `PAID`, `PRESENT`, fund surplus |
| `--color-warning` | `#d97706` | `#fbbf24` | `UNPAID`, `GUEST`, pending setup |
| `--color-destructive` | `#dc2626` | `#fb7185` | Errors, deactivation, destructive actions |
| `--color-border` | `#e4e4e7` | `#27272a` | Hairline `1px` dividers & card borders |
| `--color-input` | `#d4d4d8` | `#27272a` | Form input borders |

---

## 3. Typography (`next/font/google`)

- **Display & UI Sans (`--font-sans`):** `Plus Jakarta Sans` (`latin`, `vietnamese`, `display: swap`)
- **Numeric & Code Mono (`--font-mono`):** `JetBrains Mono` (`latin`, `vietnamese`, `display: swap`)
- **Hierarchy:**
  - Page `h1`: `text-2xl sm:text-3xl font-bold tracking-tight`
  - Section `h2`: `text-base font-semibold tracking-tight`
  - Body / Form inputs: `text-sm` (`14px`)
  - Metadata / Labels: `text-xs` (`12px`)
  - Monetary figures (`VND`): `font-mono font-bold whitespace-nowrap tabular-nums`

---

## 4. Dual-Platform Responsive Shell (`AppShell`)

- **Desktop (`≥ 1024px`):**
  - Sticky edge-to-edge left sidebar (`w-64`, `border-r border-border/80 bg-card/70`) with Brand header, 4-pillar nav (`Tổng quan /`, `Kèo giao lưu /matches`, `Chợ vợt /market`, `CLB cố định /clubs`, plus `ADMIN`-gated `/admin`), `+ Tạo CLB mới` CTA, and theme toggle.
  - Sticky frosted topbar (`h-16 border-b border-border/80 bg-background/80 backdrop-blur-xl`).
  - Centered workspace (`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8`).
- **Mobile (`< 1024px`):**
  - Sticky frosted topbar (`h-16`) with Brand logo, theme toggle, and compact user pill.
  - Floating frosted 4-tab bottom dock (`rounded-2xl border border-border/80 bg-card/90 backdrop-blur-xl shadow-lg`) with `pb-28` main content clearance.
- **Public Zero-Login Routes (`/login`, `/join/[inviteCode]`, `/pay/[matchToken]`):**
  - Outside `(app)` shell; use sticky frosted public topbar (except `/login` 2-stage Splash → Minimal Card).

---

## 5. Standardized `shadcn/ui` Component Library (`apps/web/src/components/ui/`)

All UI controls MUST compose from `src/components/ui/*` (`new-york` style, Radix UI + `class-variance-authority` + `cn`):

- **Actions & Display:** `Button`, `Badge`, `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`), `Avatar`, `Alert`, `Separator`, `Skeleton`
- **Forms:** `Input`, `Textarea`, `Label`, `Select`
- **Overlays & Navigation:** `Dialog` (desktop/universal modals), `Sheet` (`side="bottom"` for mobile QR/action drawers), `Tabs`

### VietQR Quiet-Zone Pattern
All VietQR & `/join` / `/p/` QR codes MUST sit inside a pure white high-contrast frame (`bg-white p-3 rounded-xl border border-border shadow-tile`) regardless of Light or Dark mode so banking apps scan reliably.
