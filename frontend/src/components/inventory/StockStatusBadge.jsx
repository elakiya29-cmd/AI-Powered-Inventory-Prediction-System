import { Badge } from '../ui'

const STATUS_MAP = {
  IN_STOCK: { label: 'In Stock', variant: 'success' },
  LOW_STOCK: { label: 'Low Stock', variant: 'warning' },
  OUT_OF_STOCK: { label: 'Out of Stock', variant: 'danger' },
}

export default function StockStatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || { label: status || 'Unknown', variant: 'default' }
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}
