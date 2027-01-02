import { useSearchParams } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'
import { Alert, Button, Skeleton } from '../components/ui'
import {
  InventoryReport,
  OverviewReport,
  PredictionReport,
  ProductReport,
  ProfitReport,
  ReportExportButtons,
  ReportFilters,
  ReportTabs,
  SalesReport,
  StockMovementReport,
} from '../components/reports'
import { useReports } from '../hooks/useReports'

export default function Reports() {
  const [searchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') || 'overview'

  const {
    activeTab,
    setActiveTab,
    preset,
    setPreset,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    page,
    setPage,
    data,
    trends,
    loading,
    error,
    exporting,
    handleExport,
    refresh,
  } = useReports(initialTab)

  return (
    <DashboardLayout>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Reports & Analytics
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Monitor business performance, analyze inventory and sales, and download actionable reports.
          </p>
        </div>

        <ReportExportButtons
          exporting={exporting}
          onExportCsv={() => handleExport('csv')}
          onExportPdf={() => handleExport('pdf')}
        />
      </div>

      <ReportTabs activeTab={activeTab} onChange={setActiveTab} />

      {activeTab !== 'inventory' && activeTab !== 'predictions' && (
        <ReportFilters
          preset={preset}
          onPresetChange={setPreset}
          startDate={startDate}
          onStartDateChange={setStartDate}
          endDate={endDate}
          onEndDateChange={setEndDate}
        />
      )}

      {error ? (
        <Alert variant="danger" title="Unable to load report">
          <div className="flex items-center justify-between gap-2 mt-1">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={refresh}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && <OverviewReport data={data} trends={trends} />}
          {activeTab === 'sales' && <SalesReport data={data} page={page} onPageChange={setPage} />}
          {activeTab === 'profit' && <ProfitReport data={data} />}
          {activeTab === 'products' && <ProductReport data={data} />}
          {activeTab === 'inventory' && <InventoryReport data={data} page={page} onPageChange={setPage} />}
          {activeTab === 'stock_movements' && <StockMovementReport data={data} page={page} onPageChange={setPage} />}
          {activeTab === 'predictions' && <PredictionReport data={data} page={page} onPageChange={setPage} />}
        </>
      )}
    </DashboardLayout>
  )
}
