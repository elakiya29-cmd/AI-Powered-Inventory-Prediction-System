import { useCallback, useEffect, useState } from 'react'
import * as predictionService from '../services/predictionService'

export function usePredictions() {
  const [history, setHistory] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [historyError, setHistoryError] = useState('')
  const [riskFilter, setRiskFilter] = useState('all')

  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true)
    setHistoryError('')
    try {
      const data = await predictionService.getPredictions({
        stockout_risk: riskFilter,
        page,
        page_size: 10,
      })
      setHistory(data.items || [])
      setTotal(data.total || 0)
      setTotalPages(data.total_pages || 1)
    } catch (err) {
      setHistoryError(err.message || 'Failed to load prediction history.')
    } finally {
      setLoadingHistory(false)
    }
  }, [riskFilter, page])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  return {
    history,
    total,
    totalPages,
    page,
    setPage,
    loadingHistory,
    historyError,
    riskFilter,
    updateRiskFilter: (val) => {
      setRiskFilter(val)
      setPage(1)
    },
    refreshHistory: fetchHistory,
  }
}
