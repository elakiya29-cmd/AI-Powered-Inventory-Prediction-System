import { SearchInput, Select } from '../ui'

export default function InventoryFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  categories = [],
  stockStatus,
  onStockStatusChange,
  sortValue,
  onSortChange,
}) {
  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    ...categories.map((c) => ({ value: c, label: c })),
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <SearchInput
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search by name or SKU..."
        aria-label="Search inventory"
      />

      <Select
        aria-label="Filter by category"
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        placeholder=""
        options={categoryOptions}
      />

      <Select
        aria-label="Filter by stock status"
        value={stockStatus}
        onChange={(e) => onStockStatusChange(e.target.value)}
        placeholder=""
        options={[
          { value: 'all', label: 'All Stock Statuses' },
          { value: 'IN_STOCK', label: 'In Stock' },
          { value: 'LOW_STOCK', label: 'Low Stock' },
          { value: 'OUT_OF_STOCK', label: 'Out of Stock' },
        ]}
      />

      <Select
        aria-label="Sort inventory"
        value={sortValue}
        onChange={(e) => onSortChange(e.target.value)}
        placeholder=""
        options={[
          { value: 'name:asc', label: 'Name (A–Z)' },
          { value: 'name:desc', label: 'Name (Z–A)' },
          { value: 'current_stock:asc', label: 'Stock (Low–High)' },
          { value: 'current_stock:desc', label: 'Stock (High–Low)' },
          { value: 'cost_price:desc', label: 'Cost Price (High–Low)' },
        ]}
      />
    </div>
  )
}
