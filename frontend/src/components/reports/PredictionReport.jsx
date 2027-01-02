import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, EmptyState, StatCard, Table } from '../ui'
import { ProductPagination } from '../products'
import { StockoutRiskBadge } from '../predictions'

export default function PredictionReport({ data, page, onPageChange }) {
  if (!data) return null

  const columns = [
    { key: 'product_name', header: 'Product' },
    {
      key: 'created_at',
      header: 'Generated',
      render: (r) => <span className="text-xs text-muted">{new Date(r.created_at).toLocaleDateString('en-IN')}</span>,
    },
    { key: 'forecast_days', header: 'Horizon', render: (r) => `${r.forecast_days}d` },
    { key: 'total_predicted_demand', header: 'Predicted', render: (r) => `${r.total_predicted_demand} ${r.unit}` },
    { key: 'suggested_reorder_quantity', header: 'Reorder', render: (r) => `${r.suggested_reorder_quantity} ${r.unit}` },
    { key: 'stockout_risk', header: 'Risk', render: (r) => <StockoutRiskBadge risk={r.stockout_risk} /> },
    {
      key: 'is_stale',
      header: 'Snapshot',
      render: (r) => (r.is_stale ? <Badge variant="warning">Stale</Badge> : <Badge variant="default">Current</Badge>),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Products With Forecasts" value={String(data.products_with_forecasts)} />
        <StatCard label="Without Forecasts" value={String(data.products_without_forecasts)} />
        <StatCard label="Critical / High Risk" value={String((data.risk_counts?.CRITICAL || 0) + (data.risk_counts?.HIGH || 0))} />
        <StatCard label="Medium / Low Risk" value={String((data.risk_counts?.MEDIUM || 0) + (data.risk_counts?.LOW || 0))} />
      </div>

      <Alert variant="info">
        AI forecasts are estimates based on available historical sales data and stated assumptions.
        Actual future demand may differ.
      </Alert>

      {data.items?.length === 0 ? (
        <EmptyState
          title="No AI predictions available."
          description="Generate a forecast from AI Predictions."
          action={
            <Link to="/predictions">
              <Button size="sm">Go to AI Predictions</Button>
            </Link>
          }
        />
      ) : (
        <Card title="Saved AI Predictions" subtitle="Historical & current forecasts" padding="p-0">
          <Table columns={columns} data={data.items || []} />
        </Card>
      )}

      <ProductPagination
        page={page}
        totalPages={data.total_pages || 1}
        total={data.total || 0}
        onPageChange={onPageChange}
      />
    </div>
  )
}
