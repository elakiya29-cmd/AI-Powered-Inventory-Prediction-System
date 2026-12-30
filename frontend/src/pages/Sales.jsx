import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import { Alert, Button } from '../components/ui'
import { ProductPagination } from '../components/products'
import {
  CancelSaleModal,
  SalesDetails,
  SalesFilters,
  SalesForm,
  SalesInvoice,
  SalesPerformanceChart,
  SalesStats,
  SalesTable,
} from '../components/sales'
import { useSales } from '../hooks/useSales'
import * as salesService from '../services/salesService'

export default function Sales() {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    sales,
    summary,
    chart,
    total,
    totalPages,
    page,
    setPage,
    loading,
    error,
    search,
    setSearch,
    paymentMethod,
    updatePaymentMethod,
    paymentStatus,
    updatePaymentStatus,
    status,
    updateStatus,
    startDate,
    updateStartDate,
    endDate,
    updateEndDate,
    sortValue,
    updateSort,
    chartRange,
    setChartRange,
    refresh,
  } = useSales()

  const [formOpen, setFormOpen] = useState(false)
  const [detailsSale, setDetailsSale] = useState(null)
  const [invoiceSale, setInvoiceSale] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setFormOpen(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleCreateSale = async (payload) => {
    const sale = await salesService.createSale(payload)
    await refresh()
    return sale
  }

  const handleSaleCreated = (sale) => {
    setNotice({
      variant: 'success',
      text: `Sale recorded! Invoice ${sale.invoice_number} generated.`,
      sale,
    })
  }

  const handleCancelSale = async (saleId, reason) => {
    await salesService.cancelSale(saleId, reason)
    setNotice({ variant: 'success', text: 'Sale cancelled and stock restored.' })
    await refresh()
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Sales Management
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Record sales, track transactions and monitor business performance.
          </p>
        </div>

        <Button onClick={() => setFormOpen(true)}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          Record Sale
        </Button>
      </div>

      {notice && (
        <Alert variant={notice.variant}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{notice.text}</span>
            {notice.sale && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInvoiceSale(notice.sale)}
              >
                View Invoice
              </Button>
            )}
          </div>
        </Alert>
      )}

      <SalesStats summary={summary} />

      <SalesPerformanceChart
        chart={chart}
        range={chartRange}
        onRangeChange={setChartRange}
      />

      <SalesFilters
        search={search}
        onSearchChange={setSearch}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={updatePaymentMethod}
        paymentStatus={paymentStatus}
        onPaymentStatusChange={updatePaymentStatus}
        status={status}
        onStatusChange={updateStatus}
        startDate={startDate}
        onStartDateChange={updateStartDate}
        endDate={endDate}
        onEndDateChange={updateEndDate}
        sortValue={sortValue}
        onSortChange={updateSort}
      />

      <SalesTable
        sales={sales}
        loading={loading}
        error={error}
        onRetry={refresh}
        onViewDetails={(s) => setDetailsSale(s)}
        onViewInvoice={(s) => setInvoiceSale(s)}
        onPrintInvoice={(s) => setInvoiceSale(s)}
        onCancelSale={(s) => setCancelTarget(s)}
        onRecordClick={() => setFormOpen(true)}
      />

      <ProductPagination
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
      />

      <SalesForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreateSale}
        onSaleCreated={handleSaleCreated}
      />

      <SalesDetails
        sale={detailsSale}
        onClose={() => setDetailsSale(null)}
        onViewInvoice={(s) => setInvoiceSale(s)}
      />

      <SalesInvoice
        sale={invoiceSale}
        onClose={() => setInvoiceSale(null)}
      />

      <CancelSaleModal
        sale={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancelSale}
      />
    </DashboardLayout>
  )
}
