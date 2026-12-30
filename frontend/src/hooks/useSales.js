import { useCallback, useEffect, useState } from 'react'
import * as salesService from '../services/salesService'

export function useSales() {
  const [sales, setSales] = useState([])
  const [summary, setSummary] = useState({
    total_revenue: 0,
    total_transactions: 0,
    gross_profit: 0,
    payments_received: 0,
    pending_payments: 0,
    range_label: 'Last 30 days',
  })
  const [chart, setChart] = useState({ range: '30d', timezone: 'Asia/Kolkata', points: [] })
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('all')
  const [paymentStatus, setPaymentStatus] = useState('all')
  const [status, setStatus] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState('desc')
  const [chartRange, setChartRange] = useState('30d')
  const [page, setPage] = useState(1)
  const pageSize = 10

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const days = chartRange === '7d' ? 7 : chartRange === '90d' ? 90 : 30
      const [listData, sumData, chartData] = await Promise.all([
        salesService.getSales({
          search: debouncedSearch,
          payment_method: paymentMethod,
          payment_status: paymentStatus,
          status,
          start_date: startDate,
          end_date: endDate,
          sort_by: sortBy,
          sort_order: sortOrder,
          page,
          page_size: pageSize,
        }),
        salesService.getSalesSummary(days),
        salesService.getSalesChart(chartRange),
      ])
      setSales(listData.items || [])
      setTotal(listData.total || 0)
      setTotalPages(listData.total_pages || 1)
      setSummary(sumData)
      setChart(chartData)
    } catch (err) {
      setError(err.message || 'Failed to load sales.')
    } finally {
      setLoading(false)
    }
  }, [
    debouncedSearch,
    paymentMethod,
    paymentStatus,
    status,
    startDate,
    endDate,
    sortBy,
    sortOrder,
    chartRange,
    page,
  ])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  return {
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
    updatePaymentMethod: (v) => {
      setPaymentMethod(v)
      setPage(1)
    },
    paymentStatus,
    updatePaymentStatus: (v) => {
      setPaymentStatus(v)
      setPage(1)
    },
    status,
    updateStatus: (v) => {
      setStatus(v)
      setPage(1)
    },
    startDate,
    updateStartDate: (v) => {
      setStartDate(v)
      setPage(1)
    },
    endDate,
    updateEndDate: (v) => {
      setEndDate(v)
      setPage(1)
    },
    sortValue: `${sortBy}:${sortOrder}`,
    updateSort: (val) => {
      const [f, o] = val.split(':')
      setSortBy(f)
      setSortOrder(o)
      setPage(1)
    },
    chartRange,
    setChartRange,
    refresh: fetchAll,
  }
}
