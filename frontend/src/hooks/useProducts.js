import { useCallback, useEffect, useState } from 'react'
import * as productService from '../services/productService'

export function useProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [summary, setSummary] = useState({
    total_active_products: 0,
    active_categories: 0,
    archived_products: 0,
    recently_added_products: 0,
  })
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('active')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState('desc')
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
      const [listData, summaryData] = await Promise.all([
        productService.getProducts({
          search: debouncedSearch,
          category: category === 'all' ? '' : category,
          status,
          sort_by: sortBy,
          sort_order: sortOrder,
          page,
          page_size: pageSize,
        }),
        productService.getProductSummary(),
      ])
      setProducts(listData.items)
      setTotal(listData.total)
      setTotalPages(listData.total_pages)
      setCategories(listData.categories || [])
      setSummary(summaryData)
    } catch (err) {
      setError(err.message || 'Failed to load products.')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, category, status, sortBy, sortOrder, page])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const updateCategory = (val) => {
    setCategory(val)
    setPage(1)
  }

  const updateStatus = (val) => {
    setStatus(val)
    setPage(1)
  }

  const updateSort = (val) => {
    const [field, order] = val.split(':')
    setSortBy(field)
    setSortOrder(order)
    setPage(1)
  }

  return {
    products,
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
    status,
    updateStatus,
    sortValue: `${sortBy}:${sortOrder}`,
    updateSort,
    refresh: fetchAll,
  }
}
