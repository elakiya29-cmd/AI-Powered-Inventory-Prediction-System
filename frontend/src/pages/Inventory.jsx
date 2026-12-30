import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, SlidersHorizontal } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import { Alert, Button } from '../components/ui'
import { ProductPagination } from '../components/products'
import {
  InventoryFilters,
  InventoryStats,
  InventoryTable,
  ProductStockHistory,
  StockAdjustmentModal,
  StockInModal,
  StockMovementHistory,
  StockOutModal,
} from '../components/inventory'
import { useInventory } from '../hooks/useInventory'
import * as inventoryService from '../services/inventoryService'

export default function Inventory() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialStatus = searchParams.get('status') || 'all'
  const {
    items,
    categories,
    summary,
    total,
    totalPages,
    page,
    setPage,
    loading,
    error,
    search,
    setSearch,
    category,
    updateCategory,
    stockStatus,
    updateStockStatus,
    sortValue,
    updateSort,
    refresh,
  } = useInventory(initialStatus)

  const [activeTab, setActiveTab] = useState('levels')
  const [stockInOpen, setStockInOpen] = useState(false)
  const [stockOutOpen, setStockOutOpen] = useState(false)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [historyProduct, setHistoryProduct] = useState(null)
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (searchParams.get('action') === 'stock-in') {
      setSelectedProduct(null)
      setStockInOpen(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleStockIn = async (payload) => {
    await inventoryService.stockIn(payload)
    setNotice({ variant: 'success', text: 'Stock In recorded successfully.' })
    setHistoryRefreshKey((k) => k + 1)
    await refresh()
  }

  const handleStockOut = async (payload) => {
    await inventoryService.stockOut(payload)
    setNotice({ variant: 'success', text: 'Stock Out recorded successfully.' })
    setHistoryRefreshKey((k) => k + 1)
    await refresh()
  }

  const handleAdjust = async (payload) => {
    await inventoryService.adjustStock(payload)
    setNotice({ variant: 'success', text: 'Stock adjustment recorded successfully.' })
    setHistoryRefreshKey((k) => k + 1)
    await refresh()
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Inventory Management
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Monitor stock levels, manage stock movements and maintain accurate inventory records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={() => {
              setSelectedProduct(null)
              setStockInOpen(true)
            }}
          >
            <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
            Stock In
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedProduct(null)
              setStockOutOpen(true)
            }}
          >
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            Stock Out
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedProduct(null)
              setAdjustOpen(true)
            }}
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            Stock Adjustment
          </Button>
        </div>
      </div>

      {notice && <Alert variant={notice.variant}>{notice.text}</Alert>}

      <InventoryStats summary={summary} />

      <div className="inline-flex rounded-xl border border-border bg-surface p-1 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('levels')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
            activeTab === 'levels'
              ? 'bg-primary text-white shadow-2xs'
              : 'text-muted hover:text-ink hover:bg-slate-50'
          }`}
        >
          Stock Levels
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
            activeTab === 'history'
              ? 'bg-primary text-white shadow-2xs'
              : 'text-muted hover:text-ink hover:bg-slate-50'
          }`}
        >
          Stock History
        </button>
      </div>

      {activeTab === 'levels' ? (
        <>
          <InventoryFilters
            search={search}
            onSearchChange={setSearch}
            category={category}
            onCategoryChange={updateCategory}
            categories={categories}
            stockStatus={stockStatus}
            onStockStatusChange={updateStockStatus}
            sortValue={sortValue}
            onSortChange={updateSort}
          />

          <InventoryTable
            items={items}
            loading={loading}
            error={error}
            onRetry={refresh}
            onStockIn={(item) => {
              setSelectedProduct(item)
              setStockInOpen(true)
            }}
            onStockOut={(item) => {
              setSelectedProduct(item)
              setStockOutOpen(true)
            }}
            onAdjust={(item) => {
              setSelectedProduct(item)
              setAdjustOpen(true)
            }}
            onViewHistory={(item) => setHistoryProduct(item)}
          />

          <ProductPagination
            page={page}
            totalPages={totalPages}
            total={total}
            onPageChange={setPage}
          />
        </>
      ) : (
        <StockMovementHistory products={items} refreshKey={historyRefreshKey} />
      )}

      <StockInModal
        open={stockInOpen}
        onClose={() => setStockInOpen(false)}
        products={items}
        initialProduct={selectedProduct}
        onSubmit={handleStockIn}
      />

      <StockOutModal
        open={stockOutOpen}
        onClose={() => setStockOutOpen(false)}
        products={items}
        initialProduct={selectedProduct}
        onSubmit={handleStockOut}
      />

      <StockAdjustmentModal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        products={items}
        initialProduct={selectedProduct}
        onSubmit={handleAdjust}
      />

      <ProductStockHistory
        product={historyProduct}
        onClose={() => setHistoryProduct(null)}
      />
    </DashboardLayout>
  )
}
