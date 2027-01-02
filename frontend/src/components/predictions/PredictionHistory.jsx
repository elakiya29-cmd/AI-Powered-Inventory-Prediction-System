import { Eye, Sparkles } from 'lucide-react'
import { Alert, Badge, Button, EmptyState, Select, Skeleton, Table, Tooltip } from '../ui'
import { ProductPagination } from '../products'
import DataQualityBadge from './DataQualityBadge'
import StockoutRiskBadge from './StockoutRiskBadge'

export default function PredictionHistory({
  history = [],
  loading,
  error,
  riskFilter,
  onRiskFilterChange,
  page,
  totalPages,
  total,
  onPageChange,
  onViewPrediction,
  onRegenerate,
}) {
  if (error) {
    return <Alert variant="danger">{error}</Alert>
  }

  const columns = [
    { key: 'product_name', header: 'Product' },
    {
      key: 'created_at',
      header: 'Generated',
      render: (row) => (
        <span className="text-xs text-muted">
          {new Date(row.created_at).toLocaleDateString('en-IN')}
        </span>
      ),
    },
    {
      key: 'forecast_days',
      header: 'Period',
      render: (row) => <span className="text-xs">Next {row.forecast_days}d</span>,
    },
    {
      key: 'total_predicted_demand',
      header: 'Predicted',
      render: (row) => (
        <span className="tabular-nums font-medium">
          {row.total_predicted_demand} {row.unit}
        </span>
      ),
    },
    {
      key: 'suggested_reorder_quantity',
      header: 'Reorder',
      render: (row) => (
        <span className="tabular-nums">
          {row.suggested_reorder_quantity} {row.unit}
        </span>
      ),
    },
    {
      key: 'stockout_risk',
      header: 'Risk',
      render: (row) => <StockoutRiskBadge risk={row.stockout_risk} />,
    },
    {
      key: 'data_quality',
      header: 'Data Quality',
      render: (row) => <DataQualityBadge quality={row.data_quality} />,
    },
    {
      key: 'is_stale',
      header: 'Snapshot',
      render: (row) =>
        row.is_stale ? (
          <Badge variant="warning">Stale</Badge>
        ) : (
          <Badge variant="default">Historical</Badge>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <Tooltip content="View Prediction">
            <button
              type="button"
              onClick={() => onViewPrediction?.(row)}
              aria-label={`View prediction for ${row.product_name}`}
              className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-slate-100 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="Generate New Prediction">
            <button
              type="button"
              onClick={() => onRegenerate?.(row.product_id)}
              aria-label={`Generate new prediction for ${row.product_name}`}
              className="p-1.5 rounded-lg text-primary hover:bg-indigo-50 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="max-w-xs">
        <Select
          aria-label="Filter by stockout risk"
          value={riskFilter}
          onChange={(e) => onRiskFilterChange(e.target.value)}
          placeholder=""
          options={[
            { value: 'all', label: 'All Risk Levels' },
            { value: 'CRITICAL', label: 'Critical Risk' },
            { value: 'HIGH', label: 'High Risk' },
            { value: 'MEDIUM', label: 'Medium Risk' },
            { value: 'LOW', label: 'Low Risk' },
          ]}
        />
      </div>

      {loading ? (
        <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      ) : history.length === 0 ? (
        <EmptyState
          title="No prediction history yet"
          description="Generate your first AI demand forecast to see saved predictions here."
        />
      ) : (
        <>
          <Table columns={columns} data={history} />
          <ProductPagination
            page={page}
            totalPages={totalPages}
            total={total}
            onPageChange={onPageChange}
          />
        </>
      )}
    </div>
  )
}
