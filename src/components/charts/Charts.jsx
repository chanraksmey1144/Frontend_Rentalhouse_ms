import { cn } from '../../lib/cn'

export function BarSeries({ data, height = 160, valueFormatter, className, emptyText = 'No data available' }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className={cn('flex w-full flex-col', className)}>
      <div className="flex items-end gap-2" style={{ height }} aria-hidden="true">
        {data.map((d, i) => (
          <div key={i} className="group relative flex h-full flex-1 flex-col justify-end">
            <div
              className={cn(
                'w-full rounded-t-md transition-all duration-300',
                d.color || 'bg-primary-500/80 hover:bg-primary-500',
                d.value === 0 && 'bg-soft',
              )}
              style={{ height: `${(d.value / max) * 100}%` }}
            />
            <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[10px] font-medium text-ink-inverse opacity-0 transition-opacity group-hover:opacity-100">
              {valueFormatter ? valueFormatter(d.value) : d.value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 border-t border-edge pt-2">
        {data.map((d, i) => (
          <span key={i} className="flex-1 truncate text-center text-[11px] font-medium text-ink-3">
            {d.label}
          </span>
        ))}
      </div>
      {data.every((d) => d.value === 0) && (
        <p className="py-6 text-center text-sm text-ink-3">{emptyText}</p>
      )}
    </div>
  )
}

export function Donut({ segments, size = 160, thickness = 16, centerLabel, centerValue }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0)
  const stroke = size / 2 - thickness
  const circumference = 2 * Math.PI * stroke
  let offset = 0

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={centerLabel}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={stroke}
            fill="none"
            strokeWidth={thickness}
            className="stroke-soft"
          />
          {total > 0 &&
            segments.map((seg, i) => {
              const length = (seg.value / total) * circumference
              const dash = `${length} ${circumference - length}`
              const circle = (
                <circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={stroke}
                  fill="none"
                  strokeWidth={thickness}
                  stroke={seg.color}
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                  strokeLinecap="butt"
                />
              )
              offset += length
              return circle
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-ink tabular">{centerValue}</span>
          <span className="text-xs text-ink-3">{centerLabel}</span>
        </div>
      </div>
      <ul className="flex flex-col gap-2">
        {segments.map((seg, i) => (
          <li key={i} className="flex items-center gap-2 text-sm">
            <span className="size-2.5 rounded-sm" style={{ backgroundColor: seg.color }} aria-hidden="true" />
            <span className="text-ink-2">{seg.label}</span>
            <span className="ml-auto pl-3 font-medium text-ink tabular">{seg.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StackedBar({ segments, className }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        className="flex h-2.5 w-full overflow-hidden rounded-full bg-soft"
        role="img"
        aria-label="Distribution breakdown"
      >
        {segments.map((seg, i) => (
          <div
            key={i}
            style={{ width: `${(seg.value / total) * 100}%`, backgroundColor: seg.color }}
            className="h-full"
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {segments.map((seg, i) => (
          <li key={i} className="flex items-center gap-1.5 text-xs">
            <span className="size-2 rounded-sm" style={{ backgroundColor: seg.color }} aria-hidden="true" />
            <span className="text-ink-2">
              {seg.label} · <span className="font-medium text-ink">{seg.value}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}