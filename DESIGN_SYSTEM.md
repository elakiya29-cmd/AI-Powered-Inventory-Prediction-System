# StockPilot AI — UI Design System (Stage 2)

## 1. Colour Tokens

Defined in `frontend/src/index.css` via CSS variables and Tailwind CSS v4 `@theme`:

| Token | Hex | Usage |
|---|---|---|
| `--color-primary` | `#4F46E5` | Primary actions, active highlights |
| `--color-secondary` | `#818CF8` | Secondary accents, chart series |
| `--color-background` | `#F8FAFC` | Page background |
| `--color-surface` | `#FFFFFF` | Cards, modals, inputs |
| `--color-ink` | `#0F172A` | Primary text |
| `--color-muted` | `#64748B` | Secondary text, captions |
| `--color-border` | `#E2E8F0` | Borders and dividers |
| `--color-success` | `#16A34A` | In-stock / positive trends |
| `--color-warning` | `#F59E0B` | Low-stock / caution alerts |
| `--color-danger` | `#DC2626` | Out-of-stock / reorder required |

## 2. Typography

- **Font Family:** `Inter`, with system sans-serif fallbacks.
- **Scale:** `text-3xl font-bold` (main headings), `text-lg font-semibold` (section headings), `text-base font-semibold` (card headings), `text-sm` (body), `text-xs` (captions), `tabular-nums` (numerical statistics).

## 3. Reusable UI Components (`frontend/src/components/ui/`)

`Button`, `Input`, `Select`, `Card`, `Badge`, `Modal`, `Table`, `Tooltip`, `Alert`, `Avatar`, `Skeleton`, `Spinner`, `EmptyState`, `SearchInput`, `StatCard`, `ProgressBar`, `Dropdown`.

### Inventory Status Badges

Pass `status` to `<Badge status="..." />`:
- `in_stock` → **In Stock**
- `low_stock` → **Low Stock**
- `out_of_stock` → **Out of Stock**
- `overstock` → **Overstock**
- `reorder_required` → **Reorder Required**

## 4. Layout Primitives (`frontend/src/layouts/`)

- `PageWrapper`: Full-height light background wrapper.
- `Container`: Centered `max-w-7xl` responsive container.
- `Section`: Vertical section spacing with optional title & description.
- `ResponsiveGrid`: 1–4 column responsive grid.

## 5. Chart Theme (`frontend/src/utils/chartTheme.js`)

Exports `CHART_COLORS`, `CHART_SERIES_PALETTE`, `CHART_AXIS_PROPS`, `CHART_GRID_PROPS`, `CHART_TOOLTIP_STYLE`, and `CHART_LEGEND_STYLE` for Recharts.

## 6. Development Preview

In development mode (`import.meta.env.DEV`), visit `/design-system` to inspect all components, tokens, and sample charts.
