import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { PackageCheck } from 'lucide-react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts'
import DesignSystem from './pages/DesignSystem'

const sampleData = [
  { name: 'Mon', value: 12 },
  { name: 'Tue', value: 19 },
  { name: 'Wed', value: 15 },
  { name: 'Thu', value: 24 },
  { name: 'Fri', value: 22 },
]

function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-6">
        <div className="flex items-center gap-3">
          <PackageCheck className="w-8 h-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">StockPilot AI</h1>
            <p className="text-sm text-slate-500">
              AI-Based Smart Inventory Prediction System — Stage 1 Setup
            </p>
          </div>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sampleData}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#4f46e5"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <p className="text-xs text-slate-400">
          Environment verified: React, Vite, Tailwind CSS, React Router, Axios, Lucide React, and Recharts.
        </p>
      </div>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        {import.meta.env.DEV && <Route path="/design-system" element={<DesignSystem />} />}
      </Routes>
    </BrowserRouter>
  )
}
