import { useEffect, useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import {
  AIInsights,
  DashboardStats,
  InventoryDistribution,
  LowStockAlerts,
  QuickActions,
  RecentActivity,
  RecentProducts,
  SalesDemandChart,
  TopSellingProducts,
  WelcomeSection,
} from '../components/dashboard'
import * as productService from '../services/productService'
import * as inventoryService from '../services/inventoryService'
import * as salesService from '../services/salesService'
import * as predictionService from '../services/predictionService'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [salesSummary, setSalesSummary] = useState(null)
  const [salesChart, setSalesChart] = useState(null)
  const [chartRange, setChartRange] = useState('30d')
  const [topProducts, setTopProducts] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])
  const [movements, setMovements] = useState([])
  const [recentProducts, setRecentProducts] = useState([])
  const [predictionSummary, setPredictionSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function loadDashboard() {
      try {
        const [invSummary, sSummary, top, lowStock, movRes, prodList, predSum] = await Promise.all([
          inventoryService.getInventorySummary(),
          salesService.getSalesSummary(30),
          salesService.getTopSellingProducts(5),
          inventoryService.getLowStockProducts(),
          inventoryService.getStockMovements({ page: 1, page_size: 5 }),
          productService.getProducts({ status: 'active', page: 1, page_size: 5 }),
          predictionService.getPredictionSummary(),
        ])
        if (!active) return
        setSummary(invSummary)
        setSalesSummary(sSummary)
        setTopProducts(top || [])
        setLowStockItems(lowStock || [])
        setMovements(movRes?.items || [])
        setRecentProducts(prodList?.items || [])
        setPredictionSummary(predSum)
      } catch {
        // Keep safe defaults
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDashboard()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    salesService
      .getSalesChart(chartRange)
      .then((res) => {
        if (active) setSalesChart(res)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [chartRange])

  return (
    <DashboardLayout>
      {({ user, onComingSoon }) => (
        <>
          <WelcomeSection user={user} />

          <DashboardStats summary={summary} salesSummary={salesSummary} />

          <QuickActions onComingSoon={onComingSoon} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <SalesDemandChart
                chart={salesChart}
                range={chartRange}
                onRangeChange={setChartRange}
              />
            </div>
            <InventoryDistribution categories={summary?.category_distribution || []} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <LowStockAlerts items={lowStockItems} />
            <TopSellingProducts items={topProducts} />
            <RecentActivity movements={movements} />
          </div>

          <AIInsights predictionSummary={predictionSummary} />

          <RecentProducts products={recentProducts} loading={loading} />
        </>
      )}
    </DashboardLayout>
  )
}
