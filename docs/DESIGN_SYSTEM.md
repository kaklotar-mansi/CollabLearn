# CollabLearn Design System Specification

## 1. Brand Identity & Philosophy
CollabLearn is designed with an editorial, humanistic aesthetic inspired by high-quality print journalism and rigorous academic publications. It avoids generic modern SaaS AI aesthetics—specifically eschewing neon gradient text, purple glowing blobs, floating glassmorphic cards, emoji icons, and centered-everything layouts.

### Wordmark Logo
The CollabLearn logo is an SVG mark featuring an open folio glyph coupled with high-contrast serif lettering in Fraunces, anchored by the deep forest green primary brand hue (`#1F4D3A`).

---

## 2. Color Palette & Semantics

### Light Theme (Default)
| Token | Hex Value | Semantic Usage |
|---|---|---|
| `--color-bg` | `#FAF8F4` | Platform canvas, warm off-white editorial background |
| `--color-surface` | `#FFFFFF` | Cards, modals, sidebars, elevated surfaces |
| `--color-ink` | `#1B1B1F` | Primary headings, titles, high-contrast body text |
| `--color-muted` | `#6B6B73` | Secondary text, subtitles, metadata, timestamps |
| `--color-border` | `#E6E2DA` | Subtle 1px structural dividing borders and card outlines |
| `--color-primary` | `#1F4D3A` | Brand actions, primary CTA buttons, active tabs, highlights |
| `--color-primary-hover` | `#163A2C` | Hover/focus state for primary buttons |
| `--color-accent` | `#E8A33D` | Amber accent for XP badges, ratings stars, highlights |
| `--color-danger` | `#B3261E` | Destructive actions, validation errors, penalty indicators |
| `--color-success` | `#2E7D32` | Completed lessons, passing quiz scores |
| `--color-warning` | `#ED6C02` | Approaching deadlines, draft indicators |

### Dark Theme
| Token | Hex Value | Semantic Usage |
|---|---|---|
| `--color-bg` | `#121413` | Dark obsidian base canvas |
| `--color-surface` | `#1A1D1B` | Elevated card surfaces, floating sidebars |
| `--color-ink` | `#F3F1EC` | Primary text with WCAG AA compliance against dark surface |
| `--color-muted` | `#A6A59E` | Secondary metadata and helper text |
| `--color-border` | `#2A2F2C` | Restrained card boundaries and separators |
| `--color-primary` | `#2C6E53` | Adjusted deep green for optimal dark mode contrast |
| `--color-accent` | `#F5B853` | Warm amber tuned for dark mode readability |
| `--color-danger` | `#CF6679` | Standard dark mode danger tone |

---

## 3. Typography

- **Display & Headings**: `Fraunces` (variable optical size serif, 400, 600, 700 weights).
- **Body & UI**: `Inter` (sans-serif, clean, legible at micro-sizes).
- **Code & Monospace**: `JetBrains Mono` or system mono.

### Type Scale
- `Display / Hero`: 36px - 44px (`2.25rem - 2.75rem`), leading 1.15, Fraunces bold
- `H1 / Page Title`: 28px - 32px (`1.75rem - 2.0rem`), leading 1.25, Fraunces semi-bold
- `H2 / Section Title`: 22px - 24px (`1.375rem - 1.5rem`), leading 1.3, Fraunces semi-bold
- `H3 / Card Title`: 18px - 20px (`1.125rem - 1.25rem`), leading 1.35, Inter semi-bold
- `Body Large`: 16px (`1.0rem`), leading 1.5, Inter regular
- `Body Small`: 14px (`0.875rem`), leading 1.45, Inter regular
- `Caption / Micro`: 12px (`0.75rem`), leading 1.4, Inter medium

---

## 4. Spacing, Borders & Radius

- **Base Unit**: 8px (0.5rem)
  - 4px (`gap-1` / `p-1`) - tight icon gaps
  - 8px (`gap-2` / `p-2`) - compact button padding
  - 16px (`gap-4` / `p-4`) - standard component padding
  - 24px (`gap-6` / `p-6`) - card internal padding
  - 32px (`gap-8` / `p-8`) - section spacing
  - 48px - 64px (`py-12` - `py-16`) - editorial section vertical rhythm
- **Border Radii**:
  - Small elements (badges, buttons, inputs): `6px` (`rounded-md`)
  - Containers (cards, modals, dropdowns): `8px` (`rounded-lg`)
  - *No pill buttons or bubbly 16px+ borders on content cards.*
- **Borders & Shadows**:
  - 1px solid border (`#E6E2DA` in light, `#2A2F2C` in dark).
  - Micro-shadow for elevation: `shadow-[0_1px_3px_rgba(0,0,0,0.05)]`.

---

## 5. Iconography & Media Rules
- **Icons**: Lucide Icons only (`lucide-react`). Consistent 1.5px or 2px stroke width. Never use emojis as iconography or in headings.
- **Course Art**: SVG/CSS clean geometric compositions paired with category color accents, or high-fidelity YouTube video thumbnails.
- **Empty States**: Custom minimalist SVG illustrations with clear explanatory text and primary action button.

---

## 6. Motion & Accessibility
- Transitions: Subtle `150ms - 200ms ease-out` on hover, focus, and state changes.
- Accessibility: Minimum 4.5:1 contrast ratio across all text elements (WCAG AA). Explicit keyboard focus rings (`focus-visible:ring-2 focus-visible:ring-[#1F4D3A] focus-visible:ring-offset-2`).

