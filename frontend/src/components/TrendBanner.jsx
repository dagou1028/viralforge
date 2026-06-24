export default function TrendBanner({ category, onClick }) {
  if (!category) return null

  const trendEmoji = category.trend_direction === 'up' ? '📈' : '➡️'

  return (
    <button
      onClick={onClick}
      className="glass-card p-3 hover:border-gray-600/80 transition-all text-left w-full group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{category.icon}</span>
          <span className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
            {category.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-orange-400 font-bold">{category.hot_score}</span>
          <span>{trendEmoji}</span>
        </div>
      </div>
    </button>
  )
}
