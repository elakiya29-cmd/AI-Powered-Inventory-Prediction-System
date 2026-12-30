import { Input, SearchInput, Select } from '../ui'

export default function SalesFilters({
  search,
  onSearchChange,
  paymentMethod,
  onPaymentMethodChange,
  paymentStatus,
  onPaymentStatusChange,
  status,
  onStatusChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  sortValue,
  onSortChange,
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <SearchInput
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search invoice # or customer..."
          aria-label="Search sales"
        />

        <Select
          aria-label="Filter by payment method"
          value={paymentMethod}
          onChange={(e) => onPaymentMethodChange(e.target.value)}
          placeholder=""
          options={[
            { value: 'all', label: 'All Payment Methods' },
            { value: 'Cash', label: 'Cash' },
            { value: 'UPI', label: 'UPI' },
            { value: 'Card', label: 'Card' },
            { value: 'Bank Transfer', label: 'Bank Transfer' },
            { value: 'Other', label: 'Other' },
          ]}
        />

        <Select
          aria-label="Filter by payment status"
          value={paymentStatus}
          onChange={(e) => onPaymentStatusChange(e.target.value)}
          placeholder=""
          options={[
            { value: 'all', label: 'All Payment Statuses' },
            { value: 'Paid', label: 'Paid' },
            { value: 'Pending', label: 'Pending' },
          ]}
        />

        <Select
          aria-label="Filter by sale status"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          placeholder=""
          options={[
            { value: 'all', label: 'All Sale Statuses' },
            { value: 'COMPLETED', label: 'Completed' },
            { value: 'CANCELLED', label: 'Cancelled' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          type="date"
          aria-label="Start date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
        />
        <Input
          type="date"
          aria-label="End date"
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
        />
        <Select
          aria-label="Sort sales"
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
          placeholder=""
          options={[
            { value: 'created_at:desc', label: 'Newest First' },
            { value: 'created_at:asc', label: 'Oldest First' },
            { value: 'total_amount:desc', label: 'Amount (High–Low)' },
            { value: 'total_amount:asc', label: 'Amount (Low–High)' },
          ]}
        />
      </div>
    </div>
  )
}
