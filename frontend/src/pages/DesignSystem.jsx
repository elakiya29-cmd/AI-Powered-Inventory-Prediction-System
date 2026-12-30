import { useState } from 'react'
import { Package, AlertTriangle, TrendingUp, Layers } from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts'
import BrandLogo from '../components/BrandLogo'
import { Container, PageWrapper, ResponsiveGrid, Section } from '../layouts'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Dropdown,
  EmptyState,
  Input,
  Modal,
  ProgressBar,
  SearchInput,
  Select,
  Skeleton,
  Spinner,
  StatCard,
  Table,
  Tooltip,
} from '../components/ui'
import {
  CHART_AXIS_PROPS,
  CHART_COLORS,
  CHART_GRID_PROPS,
  CHART_LEGEND_STYLE,
  CHART_SERIES_PALETTE,
  CHART_TOOLTIP_STYLE,
} from '../utils/chartTheme'

const COLOR_TOKENS = [
  { name: 'Primary', hex: '#4F46E5', className: 'bg-primary' },
  { name: 'Secondary', hex: '#818CF8', className: 'bg-secondary' },
  { name: 'Background', hex: '#F8FAFC', className: 'bg-background border border-border' },
  { name: 'Surface', hex: '#FFFFFF', className: 'bg-surface border border-border' },
  { name: 'Primary Text', hex: '#0F172A', className: 'bg-ink' },
  { name: 'Muted Text', hex: '#64748B', className: 'bg-muted' },
  { name: 'Success', hex: '#16A34A', className: 'bg-success' },
  { name: 'Warning', hex: '#F59E0B', className: 'bg-warning' },
  { name: 'Danger', hex: '#DC2626', className: 'bg-danger' },
]

const SAMPLE_SERIES = [
  { month: 'Jan', demand: 120, forecast: 132 },
  { month: 'Feb', demand: 148, forecast: 150 },
  { month: 'Mar', demand: 138, forecast: 145 },
  { month: 'Apr', demand: 175, forecast: 170 },
  { month: 'May', demand: 192, forecast: 198 },
]

const SAMPLE_PIE = [
  { name: 'In Stock', value: 62 },
  { name: 'Low Stock', value: 18 },
  { name: 'Reorder', value: 12 },
  { name: 'Overstock', value: 8 },
]

const SAMPLE_TABLE_DATA = [
  { id: 'SKU-101', name: 'Wireless Barcode Scanner', stock: 84, status: 'in_stock' },
  { id: 'SKU-102', name: 'Thermal Shipping Labels', stock: 14, status: 'low_stock' },
  { id: 'SKU-103', name: 'RFID Smart Tags (Pack)', stock: 0, status: 'out_of_stock' },
  { id: 'SKU-104', name: 'Heavy-Duty Packing Tape', stock: 420, status: 'overstock' },
  { id: 'SKU-105', name: 'Bluetooth Receipt Printer', stock: 6, status: 'reorder_required' },
]

export default function DesignSystem() {
  const [modalOpen, setModalOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('electronics')

  const tableColumns = [
    { key: 'id', header: 'SKU' },
    { key: 'name', header: 'Item Name' },
    {
      key: 'stock',
      header: 'Units',
      render: (row) => <span className="tabular-nums font-medium">{row.stock}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge status={row.status} />,
    },
  ]

  return (
    <PageWrapper>
      <Container className="space-y-12">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-2">
            <BrandLogo showTagline />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Stage 2 — UI Design System
            </h1>
            <p className="text-sm text-muted">
              Development-only preview of colour tokens, typography, components, and chart styles.
              All numbers, percentages, inventory records, and charts below are illustrative sample data.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Avatar name="StockPilot Admin" />
            <Dropdown
              triggerLabel="Quick Actions"
              items={[
                { label: 'Open Modal', onClick: () => setModalOpen(true) },
                { label: 'Reset Search', onClick: () => setSearch('') },
              ]}
            />
          </div>
        </header>

        <Section title="1. Colour Palette" description="Tailwind CSS v4 tokens and CSS variables.">
          <ResponsiveGrid cols={3}>
            {COLOR_TOKENS.map((token) => (
              <div
                key={token.name}
                className="flex items-center gap-3 p-3 bg-surface border border-border rounded-xl"
              >
                <div className={`w-10 h-10 rounded-lg shrink-0 ${token.className}`} />
                <div>
                  <p className="text-sm font-semibold text-ink">{token.name}</p>
                  <p className="text-xs text-muted font-mono">{token.hex}</p>
                </div>
              </div>
            ))}
          </ResponsiveGrid>
        </Section>

        <Section
          title="2. Typography & Stat Cards (Sample Data)"
          description="Inter font scale and tabular numerals using illustrative sample statistics."
        >
          <Card>
            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight text-ink">Main Heading (30px Bold)</h1>
              <h2 className="text-xl font-semibold text-ink">Section Heading (20px Semibold)</h2>
              <h3 className="text-base font-semibold text-ink">Card Heading (16px Semibold)</h3>
              <p className="text-sm text-ink">Body text (14px Regular) — Clean, readable SaaS copy.</p>
              <p className="text-xs text-muted">Caption / Muted text (12px) — Secondary metadata.</p>
            </div>
          </Card>

          <ResponsiveGrid cols={4}>
            <StatCard label="Total SKUs (Sample)" value="1,284" trend="+12.4%" icon={Package} />
            <StatCard label="Low Stock Alerts (Sample)" value="23" trend="-4.1%" trendDirection="down" icon={AlertTriangle} />
            <StatCard label="Predicted Demand (Sample)" value="320 units" trend="+8.5%" icon={TrendingUp} />
            <StatCard label="Active Categories (Sample)" value="18" icon={Layers} />
          </ResponsiveGrid>
        </Section>

        <Section title="3. Buttons, Badges & Alerts" description="Interactive states and inventory statuses.">
          <Card title="Buttons">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button loading>Loading</Button>
              <Button disabled>Disabled</Button>
              <Tooltip content="Opens sample modal">
                <Button variant="outline" onClick={() => setModalOpen(true)}>
                  Open Modal
                </Button>
              </Tooltip>
            </div>
          </Card>

          <Card title="Inventory Status Badges">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge status="in_stock" />
              <Badge status="low_stock" />
              <Badge status="out_of_stock" />
              <Badge status="overstock" />
              <Badge status="reorder_required" />
            </div>
          </Card>

          <ResponsiveGrid cols={2}>
            <Alert variant="info" title="System Ready">
              Design system tokens and components are loaded.
            </Alert>
            <Alert variant="warning" title="Low Stock Notice">
              3 items are approaching their reorder threshold.
            </Alert>
          </ResponsiveGrid>
        </Section>

        <Section title="4. Form Inputs & Progress" description="Accessible inputs, search, select, and progress.">
          <Card>
            <ResponsiveGrid cols={3}>
              <Input label="Product Name" placeholder="e.g. Wireless Scanner" hint="Enter SKU title" />
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: 'electronics', label: 'Electronics' },
                  { value: 'packaging', label: 'Packaging' },
                  { value: 'office', label: 'Office Supplies' },
                ]}
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">Search</label>
                <SearchInput
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter SKUs..."
                />
              </div>
            </ResponsiveGrid>
            <div className="mt-6 max-w-md space-y-3">
              <ProgressBar label="Warehouse Capacity" value={72} tone="primary" />
              <ProgressBar label="Reorder Readiness" value={45} tone="warning" />
            </div>
          </Card>
        </Section>

        <Section
          title="5. Data Table, Loading & Empty States (Sample Data)"
          description="Illustrative sample inventory records, loading placeholders, and empty state."
        >
          <Table columns={tableColumns} data={SAMPLE_TABLE_DATA} />
          <ResponsiveGrid cols={2}>
            <Card title="Loading States">
              <div className="space-y-3">
                <Spinner label="Syncing inventory..." />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </Card>
            <EmptyState
              title="No predictions yet"
              description="Sample empty state for future inventory modules."
              action={<Button size="sm">Add Sample Item</Button>}
            />
          </ResponsiveGrid>
        </Section>

        <Section
          title="6. Chart Design System (Sample Data)"
          description="Recharts styling with illustrative sample data only."
        >
          <ResponsiveGrid cols={2}>
            <Card title="Line Chart — Demand vs Forecast">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={SAMPLE_SERIES}>
                    <CartesianGrid {...CHART_GRID_PROPS} />
                    <XAxis dataKey="month" {...CHART_AXIS_PROPS} />
                    <YAxis {...CHART_AXIS_PROPS} />
                    <RechartsTooltip {...CHART_TOOLTIP_STYLE} />
                    <Legend {...CHART_LEGEND_STYLE} />
                    <Line type="monotone" dataKey="demand" stroke={CHART_COLORS.primary} strokeWidth={2} />
                    <Line type="monotone" dataKey="forecast" stroke={CHART_COLORS.secondary} strokeWidth={2} strokeDasharray="4 4" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Bar Chart — Monthly Units">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={SAMPLE_SERIES}>
                    <CartesianGrid {...CHART_GRID_PROPS} />
                    <XAxis dataKey="month" {...CHART_AXIS_PROPS} />
                    <YAxis {...CHART_AXIS_PROPS} />
                    <RechartsTooltip {...CHART_TOOLTIP_STYLE} />
                    <Bar dataKey="demand" fill={CHART_COLORS.primary} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Area Chart — Stock Trend">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={SAMPLE_SERIES}>
                    <CartesianGrid {...CHART_GRID_PROPS} />
                    <XAxis dataKey="month" {...CHART_AXIS_PROPS} />
                    <YAxis {...CHART_AXIS_PROPS} />
                    <RechartsTooltip {...CHART_TOOLTIP_STYLE} />
                    <Area type="monotone" dataKey="forecast" stroke={CHART_COLORS.success} fill={CHART_COLORS.success} fillOpacity={0.12} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Pie Chart — Inventory Distribution">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={SAMPLE_PIE} dataKey="value" nameKey="name" innerRadius={48} outerRadius={76} paddingAngle={3}>
                      {SAMPLE_PIE.map((entry, index) => (
                        <Cell key={entry.name} fill={CHART_SERIES_PALETTE[index % CHART_SERIES_PALETTE.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip {...CHART_TOOLTIP_STYLE} />
                    <Legend {...CHART_LEGEND_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </ResponsiveGrid>
        </Section>
      </Container>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sample Modal Dialog"
        description="Accessible modal with Escape key and backdrop close."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setModalOpen(false)}>Confirm</Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          This modal demonstrates the StockPilot AI surface, border, and action button styling.
        </p>
      </Modal>
    </PageWrapper>
  )
}
