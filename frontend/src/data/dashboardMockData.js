export const SAMPLE_STATS = [
  { id: 'total-products', label: 'Total Products (Sample)', value: '128', trend: '+4.2%', trendDirection: 'up', iconKey: 'package' },
  { id: 'available-stock', label: 'Available Stock (Sample)', value: '4,820', trend: '+6.1%', trendDirection: 'up', iconKey: 'boxes' },
  { id: 'low-stock', label: 'Low Stock Items (Sample)', value: '6', trend: '-2.0%', trendDirection: 'down', iconKey: 'alert' },
  { id: 'out-of-stock', label: 'Out of Stock (Sample)', value: '2', trend: '0.0%', trendDirection: 'down', iconKey: 'ban' },
  { id: 'total-sales', label: 'Total Sales (Sample)', value: '₹2,48,500', trend: '+9.4%', trendDirection: 'up', iconKey: 'indianRupee' },
  { id: 'inventory-value', label: 'Inventory Value (Sample)', value: '₹11,90,000', trend: '+3.1%', trendDirection: 'up', iconKey: 'wallet' },
]

export const SALES_DEMAND_SERIES = {
  '7d': [
    { label: 'Mon', sales: 32, forecast: 35 },
    { label: 'Tue', sales: 41, forecast: 40 },
    { label: 'Wed', sales: 38, forecast: 42 },
    { label: 'Thu', sales: 49, forecast: 48 },
    { label: 'Fri', sales: 54, forecast: 56 },
    { label: 'Sat', sales: 46, forecast: 48 },
    { label: 'Sun', sales: 40, forecast: 43 },
  ],
  '30d': [
    { label: 'Wk 1', sales: 180, forecast: 190 },
    { label: 'Wk 2', sales: 210, forecast: 215 },
    { label: 'Wk 3', sales: 195, forecast: 205 },
    { label: 'Wk 4', sales: 245, forecast: 250 },
  ],
  '90d': [
    { label: 'Month 1', sales: 720, forecast: 740 },
    { label: 'Month 2', sales: 810, forecast: 825 },
    { label: 'Month 3', sales: 890, forecast: 910 },
  ],
}

export const CATEGORY_DISTRIBUTION = [
  { name: 'Electronics', value: 42 },
  { name: 'Groceries', value: 24 },
  { name: 'Clothing', value: 16 },
  { name: 'Stationery', value: 11 },
  { name: 'Other', value: 7 },
]

export const LOW_STOCK_ALERTS = [
  { id: 'SKU-102', name: 'Thermal Shipping Labels', current: 14, threshold: 25, status: 'low_stock' },
  { id: 'SKU-103', name: 'RFID Smart Tags (Pack)', current: 0, threshold: 20, status: 'out_of_stock' },
  { id: 'SKU-105', name: 'Bluetooth Receipt Printer', current: 6, threshold: 15, status: 'reorder_required' },
  { id: 'SKU-108', name: 'A4 Copier Paper Ream', current: 12, threshold: 30, status: 'low_stock' },
]

export const RECENT_ACTIVITY = [
  { id: 'act-1', type: 'product', title: 'Product added (Sample)', description: 'Wireless Barcode Scanner (SKU-101) added to catalog.', time: '10 mins ago' },
  { id: 'act-2', type: 'stock', title: 'Stock updated (Sample)', description: 'Heavy-Duty Packing Tape restocked (+120 units).', time: '45 mins ago' },
  { id: 'act-3', type: 'sale', title: 'Sale recorded (Sample)', description: 'Order #SP-4092 recorded for 8 units.', time: '2 hours ago' },
  { id: 'act-4', type: 'warning', title: 'Low-stock warning (Sample)', description: 'Thermal Shipping Labels fell below 25 units.', time: '4 hours ago' },
]

export const RECENT_PRODUCTS = [
  { id: 'SKU-101', name: 'Wireless Barcode Scanner', category: 'Electronics', stock: 84, price: '₹2,499', status: 'in_stock' },
  { id: 'SKU-102', name: 'Thermal Shipping Labels', category: 'Stationery', stock: 14, price: '₹450', status: 'low_stock' },
  { id: 'SKU-103', name: 'RFID Smart Tags (Pack)', category: 'Electronics', stock: 0, price: '₹1,200', status: 'out_of_stock' },
  { id: 'SKU-104', name: 'Heavy-Duty Packing Tape', category: 'Other', stock: 420, price: '₹180', status: 'overstock' },
  { id: 'SKU-105', name: 'Bluetooth Receipt Printer', category: 'Electronics', stock: 6, price: '₹5,999', status: 'reorder_required' },
]

export const QUICK_ACTIONS = [
  { id: 'add-product', label: 'Add Product', stage: 'Stage 6 (Product Management)' },
  { id: 'update-stock', label: 'Update Stock', stage: 'Stage 7 (Inventory Management)' },
  { id: 'record-sale', label: 'Record Sale', stage: 'Stage 8 (Sales Management)' },
  { id: 'generate-forecast', label: 'Generate Forecast', stage: 'Stage 9 (Gemini AI)' },
  { id: 'view-reports', label: 'View Reports', stage: 'Stage 10 (Reports & Analytics)' },
]
