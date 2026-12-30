import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import DashboardLayout from '../layouts/DashboardLayout'
import { Alert, Button } from '../components/ui'
import {
  ArchiveProductModal,
  ProductDetails,
  ProductFilters,
  ProductForm,
  ProductPagination,
  ProductStats,
  ProductTable,
  RestoreProductModal,
} from '../components/products'
import { useProducts } from '../hooks/useProducts'
import * as productService from '../services/productService'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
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
    sortValue,
    updateSort,
    refresh,
  } = useProducts()

  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [viewingProduct, setViewingProduct] = useState(null)
  const [archivingProduct, setArchivingProduct] = useState(null)
  const [restoringProduct, setRestoringProduct] = useState(null)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingProduct(null)
      setFormOpen(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleSave = async (payload) => {
    if (editingProduct) {
      await productService.updateProduct(editingProduct.id, payload)
      setNotice({ variant: 'success', text: 'Product updated successfully.' })
    } else {
      await productService.createProduct(payload)
      setNotice({ variant: 'success', text: 'Product added to catalogue.' })
    }
    await refresh()
  }

  const handleArchive = async (productId) => {
    try {
      await productService.archiveProduct(productId)
      setNotice({ variant: 'success', text: 'Product archived.' })
      await refresh()
    } catch (err) {
      setNotice({ variant: 'danger', text: err.message })
    }
  }

  const handleRestore = async (product) => {
    try {
      await productService.restoreProduct(product.id)
      setNotice({ variant: 'success', text: `"${product.name}" restored.` })
      await refresh()
    } catch (err) {
      setNotice({ variant: 'danger', text: err.message })
    }
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Product Management
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Manage and organize your product catalogue.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingProduct(null)
            setFormOpen(true)
          }}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Product
        </Button>
      </div>

      {notice && (
        <Alert variant={notice.variant}>{notice.text}</Alert>
      )}

      <ProductStats summary={summary} />

      <ProductFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={updateCategory}
        categories={categories}
        status={status}
        onStatusChange={updateStatus}
        sortValue={sortValue}
        onSortChange={updateSort}
      />

      <ProductTable
        products={products}
        loading={loading}
        error={error}
        onRetry={refresh}
        onView={(prod) => setViewingProduct(prod)}
        onEdit={(prod) => {
          setEditingProduct(prod)
          setFormOpen(true)
        }}
        onArchive={(prod) => setArchivingProduct(prod)}
        onRestore={(prod) => setRestoringProduct(prod)}
        onAddClick={() => {
          setEditingProduct(null)
          setFormOpen(true)
        }}
      />

      <ProductPagination
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
      />

      <ProductForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSave}
        initialProduct={editingProduct}
        categories={categories}
      />

      <ProductDetails
        product={viewingProduct}
        onClose={() => setViewingProduct(null)}
        onRestore={(prod) => setRestoringProduct(prod)}
      />

      <ArchiveProductModal
        product={archivingProduct}
        onClose={() => setArchivingProduct(null)}
        onConfirm={handleArchive}
      />

      <RestoreProductModal
        product={restoringProduct}
        onClose={() => setRestoringProduct(null)}
        onConfirm={handleRestore}
      />
    </DashboardLayout>
  )
}
