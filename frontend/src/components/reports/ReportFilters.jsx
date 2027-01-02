import { Input, Select } from '../ui'

const PRESET_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'this_year', label: 'This Year' },
  { value: 'custom', label: 'Custom Date Range' },
]

export default function ReportFilters({
  preset,
  onPresetChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
}) {
  return (
    <div className="print:hidden grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
      <Select
        label="Reporting Period"
        value={preset}
        onChange={(e) => onPresetChange(e.target.value)}
        placeholder=""
        options={PRESET_OPTIONS}
      />
      {preset === 'custom' && (
        <>
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
          />
          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
          />
        </>
      )}
    </div>
  )
}
