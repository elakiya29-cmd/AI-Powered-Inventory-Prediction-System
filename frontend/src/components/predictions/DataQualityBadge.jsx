import { Badge } from '../ui'

const QUALITY_MAP = {
  INSUFFICIENT_DATA: { label: 'Insufficient Data', variant: 'danger' },
  LIMITED_DATA: { label: 'Limited Data', variant: 'warning' },
  MORE_HISTORY_AVAILABLE: { label: 'Adequate History', variant: 'success' },
}

export default function DataQualityBadge({ quality }) {
  const cfg = QUALITY_MAP[quality] || { label: quality || 'Unknown', variant: 'default' }
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}
