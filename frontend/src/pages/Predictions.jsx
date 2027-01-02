import { useEffect, useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import { Alert } from '../components/ui'
import {
  AIAnalysis,
  DemandForecastChart,
  HistoricalDataSummary,
  PredictionForm,
  PredictionHistory,
  PredictionLoading,
  PredictionStats,
  ProjectedStockChart,
  ReorderRecommendations,
} from '../components/predictions'
import { usePredictions } from '../hooks/usePredictions'
import { generateIdempotencyKey } from '../services/inventoryService'
import * as inventoryService from '../services/inventoryService'
import * as predictionService from '../services/predictionService'

export default function Predictions() {
  const {
    history,
    total,
    totalPages,
    page,
    setPage,
    loadingHistory,
    historyError,
    riskFilter,
    updateRiskFilter,
    refreshHistory,
  } = usePredictions()

  const [activeTab, setActiveTab] = useState('forecast')
  const [products, setProducts] = useState([])
  const [productId, setProductId] = useState('')
  const [historicalWindow, setHistoricalWindow] = useState(30)
  const [forecastDays, setForecastDays] = useState(7)
  const [safetyStock, setSafetyStock] = useState('0')
  const [leadTime, setLeadTime] = useState('3')

  const [dataSummary, setDataSummary] = useState(null)
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [summaryError, setSummaryError] = useState('')

  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState('')
  const [activePrediction, setActivePrediction] = useState(null)

  useEffect(() => {
    inventoryService
      .getInventory({ page: 1, page_size: 50 })
      .then((res) => {
        const list = res.items || []
        setProducts(list)
        if (list.length > 0 && !productId) {
          setProductId(list[0].id)
          setSafetyStock(String(list[0].reorder_level ?? 0))
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!productId) return
    let active = true
    setSummaryLoading(true)
    setSummaryError('')
    predictionService
      .getForecastDataSummary(productId, historicalWindow)
      .then((res) => {
        if (!active) return
        setDataSummary(res)
        setSafetyStock(String(res.reorder_level ?? 0))
      })
      .catch((err) => {
        if (active) setSummaryError(err.message || 'Failed to load product history.')
      })
      .finally(() => {
        if (active) setSummaryLoading(false)
      })
    return () => {
      active = false
    }
  }, [productId, historicalWindow])

  const canGenerate =
    Boolean(productId) &&
    dataSummary &&
    dataSummary.data_quality !== 'INSUFFICIENT_DATA'

  const handleGenerate = async () => {
    setGenerateError('')
    setGenerating(true)
    try {
      const res = await predictionService.generatePrediction({
        product_id: productId,
        forecast_days: forecastDays,
        historical_window_days: historicalWindow,
        safety_stock: Math.max(0, Number(safetyStock) || 0),
        supplier_lead_time_days: Math.max(1, Number(leadTime) || 3),
        idempotency_key: generateIdempotencyKey(),
      })
      setActivePrediction(res)
      setActiveTab('forecast')
      await refreshHistory()
    } catch (err) {
      setGenerateError(err.message || 'Failed to generate AI prediction.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          AI Demand Predictions
        </h1>
        <p className="text-sm text-muted">
          Analyze historical sales and estimate future inventory demand using Google Gemini.
        </p>
      </div>

      <div className="inline-flex rounded-xl border border-border bg-surface p-1 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('forecast')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
            activeTab === 'forecast'
              ? 'bg-primary text-white shadow-2xs'
              : 'text-muted hover:text-ink hover:bg-slate-50'
          }`}
        >
          Generate Forecast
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
          Prediction History
        </button>
      </div>

      {activeTab === 'forecast' ? (
        <div className="space-y-6">
          <PredictionForm
            products={products}
            productId={productId}
            onProductChange={(id) => {
              setProductId(id)
              setActivePrediction(null)
            }}
            historicalWindow={historicalWindow}
            onHistoricalWindowChange={setHistoricalWindow}
            forecastDays={forecastDays}
            onForecastDaysChange={setForecastDays}
            safetyStock={safetyStock}
            onSafetyStockChange={setSafetyStock}
            leadTime={leadTime}
            onLeadTimeChange={setLeadTime}
            canGenerate={canGenerate}
            generating={generating}
            onGenerate={handleGenerate}
          />

          <HistoricalDataSummary
            summary={dataSummary}
            loading={summaryLoading}
            error={summaryError}
          />

          {generateError && (
            <Alert variant="danger" title="Prediction Failed">
              {generateError}
            </Alert>
          )}

          {generating && <PredictionLoading />}

          {!generating && activePrediction && (
            <div className="space-y-6">
              {activePrediction.is_stale && (
                <Alert variant="warning" title="Stale Forecast Snapshot">
                  Current product stock differs from the snapshot used when this forecast was
                  generated.
                </Alert>
              )}

              {activePrediction.unusual_forecast_flag && (
                <Alert variant="warning" title="Unusual Forecast Magnitude">
                  The estimated demand is significantly higher than the historical average
                  baseline. Please review carefully.
                </Alert>
              )}

              <PredictionStats prediction={activePrediction} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <DemandForecastChart
                  dataSummary={dataSummary}
                  prediction={activePrediction}
                />
                <ProjectedStockChart prediction={activePrediction} />
              </div>

              <ReorderRecommendations prediction={activePrediction} />

              <AIAnalysis prediction={activePrediction} />
            </div>
          )}
        </div>
      ) : (
        <PredictionHistory
          history={history}
          loading={loadingHistory}
          error={historyError}
          riskFilter={riskFilter}
          onRiskFilterChange={updateRiskFilter}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          onViewPrediction={(pred) => {
            setProductId(pred.product_id)
            setActivePrediction(pred)
            setActiveTab('forecast')
          }}
          onRegenerate={(pid) => {
            setProductId(pid)
            setActivePrediction(null)
            setActiveTab('forecast')
          }}
        />
      )}
    </DashboardLayout>
  )
}
