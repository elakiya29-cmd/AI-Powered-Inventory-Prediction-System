const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'sales', label: 'Sales' },
  { id: 'profit', label: 'Profit' },
  { id: 'products', label: 'Products' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'stock_movements', label: 'Stock Movements' },
  { id: 'predictions', label: 'AI Predictions' },
]

export default function ReportTabs({ activeTab, onChange }) {
  return (
    <div className="print:hidden inline-flex flex-wrap rounded-xl border border-border bg-surface p-1 gap-1">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
            activeTab === tab.id
              ? 'bg-primary text-white shadow-2xs'
              : 'text-muted hover:text-ink hover:bg-slate-50'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
