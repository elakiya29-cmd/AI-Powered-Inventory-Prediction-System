import { Badge } from '../ui'

const RISK_MAP = {
  CRITICAL: { label: 'Critical Risk', variant: 'danger' },
  HIGH: { label: 'High Risk', variant: 'danger' },
  MEDIUM: { label: 'Medium Risk', variant: 'warning' },
  LOW: { label: 'Low Risk', variant: 'success' },
  UNKNOWN: { label: 'Unknown', variant: 'default' },
}

export default function StockoutRiskBadge({ risk }) {
  const cfg = RISK_MAP[risk] || { label: risk || 'Unknown', variant: 'default' }
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>
}
