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
  WelcomeSection,
} from '../components/dashboard'
import * as productService from '../services/productService'
import * as inventoryService from '../services/inventoryService'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [lowStockItems, setLowStockItems] = useState([])
  const [movements, setMovements] = useState([])
  const [recentProducts, setRecentProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function loadDashboard() {
      try {
        const [invSummary, lowStock, movRes, prodList] = await Promise.all([
          inventoryService.getInventorySummary(),
          inventoryService.getLowStockProducts(),
          inventoryService.getStockMovements({ page: 1, page_size: 5 }),
          productService.getProducts({ status: 'active', page: 1, page_size: 5 }),
        ])
        if (!active) return
        setSummary(invSummary)
        setLowStockItems(lowStock || [])
        setMovements(movRes?.items || [])
        setRecentProducts(prodList?.items || [])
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

  return (
    <DashboardLayout>
      {({ user, onComingSoon }) => (
        <>
          <WelcomeSection user={user} />

          <DashboardStats summary={summary} />

          <QuickActions onComingSoon={onComingSoon} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <SalesDemandChart />
            </div>
            <InventoryDistribution categories={summary?.category_distribution || []} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LowStockAlerts items={lowStockItems} />
            <RecentActivity movements={movements} />
          </div>

          <AIInsights />

          <RecentProducts products={recentProducts} loading={loading} />
        </>
      )}
    </DashboardLayout>
  )
}
