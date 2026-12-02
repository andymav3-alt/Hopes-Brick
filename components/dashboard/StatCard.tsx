type StatCardProps = {
  title: string
  value: string | number
  subtitle?: string
  color?: 'green' | 'orange' | 'red' | 'neutral'
  icon?: string
}

const COLOR_CLASSES = {
  green: 'bg-gradient-to-br from-green-50 to-green-100 border-green-300 text-green-900',
  orange: 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-300 text-orange-900',
  red: 'bg-gradient-to-br from-red-50 to-red-100 border-red-300 text-red-900',
  neutral: 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300 text-gray-900',
}

export function StatCard({
  title,
  value,
  subtitle,
  color = 'neutral',
  icon,
}: StatCardProps) {
  return (
    <div className={`border-2 rounded-xl p-5 ${COLOR_CLASSES[color]} card-hover`}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold opacity-80 uppercase tracking-wide">
          {title}
        </p>
        {icon && <span className="text-2xl">{icon}</span>}
      </div>
      <p className="text-3xl font-bold mt-2">{value}</p>
      {subtitle && (
        <p className="text-xs font-medium opacity-70 mt-1">{subtitle}</p>
      )}
    </div>
  )
}