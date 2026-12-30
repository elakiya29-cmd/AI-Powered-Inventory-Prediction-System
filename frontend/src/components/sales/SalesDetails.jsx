import { Badge, Button, Modal } from '../ui'
import { formatINR } from '../products'

export default function SalesDetails({ sale, onClose, onViewInvoice }) {
  if (!sale) return null

  return (
    <Modal
      open={Boolean(sale)}
      onClose={onClose}
      title={`Sale ${sale.invoice_number}`}
      description={`Customer: ${sale.customer_name} · ${new Date(sale.created_at).toLocaleString('en-IN')}`}
      footer={
        <>
          {onViewInvoice && (
            <Button
              variant="outline"
              onClick={() => {
                onClose()
                onViewInvoice(sale)
              }}
            >
              View Invoice
            </Button>
          )}
          <Button onClick={onClose}>Close</Button>
        </>
      }
    >
      <div className="space-y-4 max-h-[65vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <Badge variant={sale.status === 'COMPLETED' ? 'success' : 'danger'}>
            {sale.status}
          </Badge>
          <span className="text-xs text-muted">
            {sale.payment_method} · {sale.payment_status}
          </span>
        </div>

        <div className="border border-border rounded-lg divide-y divide-border text-xs">
          {sale.items?.map((it) => (
            <div key={it.product_id} className="p-2.5 flex justify-between gap-2">
              <div>
                <p className="font-medium text-ink">{it.product_name}</p>
                <p className="text-muted">
                  {it.sku} · {it.quantity} × {formatINR(it.unit_price)}
                </p>
              </div>
              <span className="tabular-nums font-semibold">{formatINR(it.line_total)}</span>
            </div>
          ))}
        </div>

        <dl className="space-y-1.5 text-xs border-t border-border pt-3">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="tabular-nums">{formatINR(sale.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Discount</dt>
            <dd className="tabular-nums">-{formatINR(sale.discount)}</dd>
          </div>
          <div className="flex justify-between font-semibold text-ink">
            <dt>Total Amount</dt>
            <dd className="tabular-nums">{formatINR(sale.total_amount)}</dd>
          </div>
          <div className="flex justify-between text-muted pt-1 border-t border-border">
            <dt>Internal Cost (Management Only)</dt>
            <dd className="tabular-nums">{formatINR(sale.total_cost)}</dd>
          </div>
          <div className="flex justify-between font-semibold text-ink">
            <dt>Gross Profit</dt>
            <dd className="tabular-nums">
              {formatINR(sale.gross_profit)}
              {sale.gross_profit_margin !== null ? ` (${sale.gross_profit_margin}%)` : ''}
            </dd>
          </div>
        </dl>

        {sale.notes && (
          <p className="text-xs text-muted bg-slate-50 border border-border rounded-lg p-2.5">
            Notes: {sale.notes}
          </p>
        )}

        {sale.status === 'CANCELLED' && (
          <p className="text-xs text-danger bg-red-50 border border-red-200 rounded-lg p-2.5">
            Cancelled: {sale.cancellation_reason}
          </p>
        )}
      </div>
    </Modal>
  )
}
