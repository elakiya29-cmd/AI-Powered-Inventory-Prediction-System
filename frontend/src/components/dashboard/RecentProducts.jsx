import { Link } from 'react-router-dom'
import { Badge, Button, Card, EmptyState, Skeleton, Table } from '../ui'
import { formatINR } from '../products'

export default function RecentProducts({ products = [], loading = false }) {
  const columns = [
    { key: 'name', header: 'Product Name' },
    {
      key: 'sku',
      header: 'SKU',
      render: (row) => <span className="font-mono text-xs">{row.sku}</span>,
    },
    { key: 'category', header: 'Category' },
    {
      key: 'current_stock',
      header: 'Current Stock',
      render: (row) => (
        <span className="tabular-nums font-medium">
          {row.current_stock} {row.unit}
        </span>
      ),
    },
    {
      key: 'unit_price',
      header: 'Unit Price',
      render: (row) => <span className="tabular-nums">{formatINR(row.unit_price)}</span>,
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.is_active ? 'success' : 'default'}>
          {row.is_active ? 'Active' : 'Archived'}
        </Badge>
      ),
    },
  ]

  return (
    <Card
      title="Recent Products"
      subtitle="Your latest active catalogue items"
      action={
        <Link to="/products" className="text-xs font-semibold text-primary hover:underline">
          View all
        </Link>
      }
      padding={loading || products.length === 0 ? 'p-5' : 'p-0'}
    >
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description="Add your first product in Product Management to see it here."
          action={
            <Link to="/products?action=add">
              <Button size="sm">Add Product</Button>
            </Link>
          }
        />
      ) : (
        <Table columns={columns} data={products} />
      )}
    </Card>
  )
}
