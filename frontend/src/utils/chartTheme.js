export const CHART_COLORS = {
  primary: '#4F46E5',
  secondary: '#818CF8',
  success: '#16A34A',
  warning: '#F59E0B',
  danger: '#DC2626',
  muted: '#64748B',
  grid: '#E2E8F0',
  surface: '#FFFFFF',
  ink: '#0F172A',
}

export const CHART_SERIES_PALETTE = [
  CHART_COLORS.primary,
  CHART_COLORS.secondary,
  CHART_COLORS.success,
  CHART_COLORS.warning,
  CHART_COLORS.danger,
]

export const CHART_AXIS_PROPS = {
  stroke: CHART_COLORS.muted,
  fontSize: 12,
  tickLine: false,
  axisLine: { stroke: CHART_COLORS.grid },
}

export const CHART_GRID_PROPS = {
  stroke: CHART_COLORS.grid,
  strokeDasharray: '3 3',
  vertical: false,
}

export const CHART_TOOLTIP_STYLE = {
  contentStyle: {
    backgroundColor: CHART_COLORS.surface,
    border: `1px solid ${CHART_COLORS.grid}`,
    borderRadius: '0.5rem',
    boxShadow: '0 10px 25px -5px rgb(15 23 42 / 0.08)',
    fontSize: '0.75rem',
    color: CHART_COLORS.ink,
  },
  labelStyle: {
    fontWeight: 600,
    color: CHART_COLORS.ink,
    marginBottom: '0.25rem',
  },
}

export const CHART_LEGEND_STYLE = {
  wrapperStyle: {
    fontSize: '0.75rem',
    color: CHART_COLORS.muted,
    paddingTop: '0.5rem',
  },
}
