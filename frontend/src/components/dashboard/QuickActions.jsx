import { useNavigate } from 'react-router-dom'
import { Plus, RefreshCw, ShoppingCart, Sparkles, BarChart3 } from 'lucide-react'
import { Button, Card } from '../ui'
import { QUICK_ACTIONS } from '../../data/dashboardMockData'

const ACTION_ICONS = {
  'add-product': Plus,
  'update-stock': RefreshCw,
  'record-sale': ShoppingCart,
  'generate-forecast': Sparkles,
  'view-reports': BarChart3,
}

export default function QuickActions({ onComingSoon }) {
  const navigate = useNavigate()

  return (
    <Card title="Quick Actions" subtitle="Catalogue & planned module shortcuts">
      <div className="flex flex-wrap gap-2.5">
        {QUICK_ACTIONS.map((action) => {
          const Icon = ACTION_ICONS[action.id]
          return (
            <Button
              key={action.id}
              variant="outline"
              size="sm"
              onClick={() => {
                if (action.id === 'add-product') {
                  navigate('/products?action=add')
                } else if (action.id === 'update-stock') {
                  navigate('/inventory?action=stock-in')
                } else if (action.id === 'record-sale') {
                  navigate('/sales?action=new')
                } else if (action.id === 'generate-forecast') {
                  navigate('/predictions')
                } else if (action.id === 'view-reports') {
                  navigate('/reports')
                } else {
                  onComingSoon?.(action.label, action.stage)
                }
              }}
            >
              {Icon && <Icon className="w-4 h-4" aria-hidden="true" />}
              {action.label}
            </Button>
          )
        })}
      </div>
    </Card>
  )
}
