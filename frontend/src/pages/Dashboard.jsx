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

export default function Dashboard() {
  const [totalProducts, setTotalProducts] = useState(0)
  const [recentProducts, setRecentProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function loadDashboardProducts() {
      try {
        const [summary, list] = await Promise.all([
          productService.getProductSummary(),
          productService.getProducts({ status: 'active', page: 1, page_size: 5 }),
        ])
        if (!active) return
        setTotalProducts(summary.total_active_products ?? 0)
        setRecentProducts(list.items ?? [])
      } catch {
        // Keep safe defaults if request fails
      } finally {
        if (active) setProductsLoading(false)
      }
    }
    loadDashboardProducts()
    return () => {
      active = false
    }
  }, [])

  return (
    <DashboardLayout>
      {({ user, onComingSoon }) => (
        <>
          <WelcomeSection user={user} />

          <DashboardStats totalProducts={totalProducts} />

          <QuickActions onComingSoon={onComingSoon} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <SalesDemandChart />
            </div>
            <InventoryDistribution />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LowStockAlerts />
            <RecentActivity />
          </div>

          <AIInsights />

          <RecentProducts products={recentProducts} loading={productsLoading} />
        </>
      )}
    </DashboardLayout>
  )
}
