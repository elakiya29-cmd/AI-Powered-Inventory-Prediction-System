import { useCallback, useEffect, useState } from 'react'
import * as reportService from '../services/reportService'

export function useReports(initialTab = 'overview') {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [preset, setPreset] = useState('30d')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)

  const [data, setData] = useState(null)
  const [trends, setTrends] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState(false)

  const fetchActiveReport = useCallback(async () => {
    if (preset === 'custom' && (!startDate || !endDate)) return
    setLoading(true)
    setError('')
    try {
      const dateParams = { preset, start_date: startDate, end_date: endDate }
      if (activeTab === 'overview') {
        const [ov, tr, cat] = await Promise.all([
          reportService.getOverviewReport(dateParams),
          reportService.getSalesTrends({ ...dateParams, grouping: 'daily' }),
          reportService.getCategoryReport(dateParams),
        ])
        setData({ overview: ov, categories: cat.categories || [] })
        setTrends(tr)
      } else if (activeTab === 'sales') {
        const [rep, tr] = await Promise.all([
          reportService.getSalesReport({ ...dateParams, page, page_size: 20 }),
          reportService.getSalesTrends({ ...dateParams, grouping: 'daily' }),
        ])
        setData(rep)
        setTrends(tr)
      } else if (activeTab === 'profit') {
        const [rep, tr] = await Promise.all([
          reportService.getProfitReport(dateParams),
          reportService.getSalesTrends({ ...dateParams, grouping: 'daily' }),
        ])
        setData(rep)
        setTrends(tr)
      } else if (activeTab === 'products') {
        const rep = await reportService.getProductReport(dateParams)
        setData(rep)
      } else if (activeTab === 'inventory') {
        const [inv, alerts] = await Promise.all([
          reportService.getInventoryReport({ page, page_size: 20 }),
          reportService.getStockAlertsReport(),
        ])
        setData({ ...inv, alerts: alerts.items || [] })
      } else if (activeTab === 'stock_movements') {
        const rep = await reportService.getStockMovementReport({
          ...dateParams,
          page,
          page_size: 20,
        })
        setData(rep)
      } else if (activeTab === 'predictions') {
        const rep = await reportService.getPredictionReport({ page, page_size: 20 })
        setData(rep)
      }
    } catch (err) {
      setError(err.message || 'Failed to load report.')
    } finally {
      setLoading(false)
    }
  }, [activeTab, preset, startDate, endDate, page])

  useEffect(() => {
    fetchActiveReport()
  }, [fetchActiveReport])

  const handleExport = async (format) => {
    const reportType = activeTab === 'overview' ? 'sales' : activeTab
    setExporting(true)
    try {
      await reportService.exportReport({
        reportType,
        format,
        preset,
        startDate,
        endDate,
      })
    } finally {
      setExporting(false)
    }
  }

  return {
    activeTab,
    setActiveTab: (tab) => {
      setActiveTab(tab)
      setPage(1)
    },
    preset,
    setPreset: (val) => {
      setPreset(val)
      setPage(1)
    },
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
    refresh: fetchActiveReport,
  }
}
