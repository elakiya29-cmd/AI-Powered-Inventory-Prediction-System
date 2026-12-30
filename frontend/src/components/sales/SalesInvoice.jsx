import { Printer } from 'lucide-react'
import BrandLogo from '../BrandLogo'
import { Badge, Button, Modal } from '../ui'
import { formatINR } from '../products'

export default function SalesInvoice({ sale, onClose }) {
  if (!sale) return null

  return (
    <Modal
      open={Boolean(sale)}
      onClose={onClose}
      title={`Invoice ${sale.invoice_number}`}
      footer={
        <div className="print:hidden flex items-center gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="w-4 h-4" aria-hidden="true" />
            Print / Save PDF
          </Button>
        </div>
      }
    >
      <div className="space-y-5 text-sm">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
          <BrandLogo showTagline />
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Sales Invoice
            </p>
            <p className="font-mono text-sm font-bold text-ink">{sale.invoice_number}</p>
            <p className="text-xs text-muted">
              {new Date(sale.created_at).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <div>
            <p className="text-muted">Customer</p>
            <p className="font-semibold text-ink">{sale.customer_name}</p>
          </div>
          <div className="text-right space-y-1">
            <Badge variant={sale.status === 'COMPLETED' ? 'success' : 'danger'}>
              {sale.status === 'COMPLETED' ? 'Completed' : 'CANCELLED'}
            </Badge>
            <p className="text-muted">
              {sale.payment_method} · {sale.payment_status}
            </p>
          </div>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border text-muted">
              <th className="py-2">Product</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sale.items?.map((it) => (
              <tr key={it.product_id}>
                <td className="py-2">
                  <p className="font-medium text-ink">{it.product_name}</p>
                  <p className="text-[11px] text-muted">{it.sku}</p>
                </td>
                <td className="py-2 text-right tabular-nums">{it.quantity}</td>
                <td className="py-2 text-right tabular-nums">{formatINR(it.unit_price)}</td>
                <td className="py-2 text-right tabular-nums font-medium">
                  {formatINR(it.line_total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="space-y-1 text-xs border-t border-border pt-3">
          <div className="flex justify-between">
            <span className="text-muted">Subtotal</span>
            <span className="tabular-nums">{formatINR(sale.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Discount</span>
            <span className="tabular-nums">-{formatINR(sale.discount)}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-ink pt-1 border-t border-border">
            <span>Total Amount</span>
            <span className="tabular-nums">{formatINR(sale.total_amount)}</span>
          </div>
        </div>
      </div>
    </Modal>
  )
}
