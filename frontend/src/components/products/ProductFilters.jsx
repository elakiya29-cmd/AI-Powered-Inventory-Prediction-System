import { SearchInput, Select } from '../ui'

const STATUS_TABS = [
  { value: 'active', label: 'Active Products' },
  { value: 'archived', label: 'Archived Products' },
  { value: 'all', label: 'All Products' },
]

export default function ProductFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  categories = [],
  status,
  onStatusChange,
  sortValue,
  onSortChange,
}) {
  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    ...categories.map((c) => ({ value: c, label: c })),
  ]

  return (
    <div className="space-y-3">
      <div className="inline-flex flex-wrap rounded-xl border border-border bg-surface p-1 gap-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onStatusChange(tab.value)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              status === tab.value
                ? 'bg-primary text-white shadow-2xs'
                : 'text-muted hover:text-ink hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchInput
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name or SKU..."
          aria-label="Search products by name or SKU"
        />

        <Select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          placeholder=""
          options={categoryOptions}
        />

        <Select
          aria-label="Sort products"
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
          placeholder=""
          options={[
            { value: 'created_at:desc', label: 'Newest First' },
            { value: 'created_at:asc', label: 'Oldest First' },
            { value: 'name:asc', label: 'Name (A–Z)' },
            { value: 'name:desc', label: 'Name (Z–A)' },
            { value: 'unit_price:desc', label: 'Price (High–Low)' },
            { value: 'unit_price:asc', label: 'Price (Low–High)' },
          ]}
        />
      </div>
    </div>
  )
}
