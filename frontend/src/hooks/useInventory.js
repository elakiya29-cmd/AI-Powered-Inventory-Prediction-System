import { useCallback, useEffect, useState } from 'react'
import * as inventoryService from '../services/inventoryService'

export function useInventory(initialStatus = 'all') {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [summary, setSummary] = useState({
    total_active_products: 0,
    in_stock_count: 0,
    low_stock_count: 0,
    out_of_stock_count: 0,
    total_inventory_value: 0,
    unit_breakdown: [],
    category_distribution: [],
  })
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [stockStatus, setStockStatus] = useState(initialStatus)
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')
  const [page, setPage] = useState(1)
  const pageSize = 10

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const fetchInventory = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [invData, sumData] = await Promise.all([
        inventoryService.getInventory({
          search: debouncedSearch,
          category: category === 'all' ? '' : category,
          stock_status: stockStatus,
          sort_by: sortBy,
          sort_order: sortOrder,
          page,
          page_size: pageSize,
        }),
        inventoryService.getInventorySummary(),
      ])
      setItems(invData.items || [])
      setTotal(invData.total || 0)
      setTotalPages(invData.total_pages || 1)
      setCategories(invData.categories || [])
      setSummary(sumData)
    } catch (err) {
      setError(err.message || 'Failed to load inventory.')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, category, stockStatus, sortBy, sortOrder, page])

  useEffect(() => {
    fetchInventory()
  }, [fetchInventory])

  return {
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
    updateCategory: (val) => {
      setCategory(val)
      setPage(1)
    },
    stockStatus,
    updateStockStatus: (val) => {
      setStockStatus(val)
      setPage(1)
    },
    sortValue: `${sortBy}:${sortOrder}`,
    updateSort: (val) => {
      const [field, order] = val.split(':')
      setSortBy(field)
      setSortOrder(order)
      setPage(1)
    },
    refresh: fetchInventory,
  }
}
