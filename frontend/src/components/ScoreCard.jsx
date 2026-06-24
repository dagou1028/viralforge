export default function ScoreCard({ scoreData }) {
  if (!scoreData) return null

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-green-400'
    if (score >= 70) return 'text-blue-400'
    if (score >= 55) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getLevelStyle = (level) => {
    if (level.includes('S')) return 'bg-gradient-to-r from-red-600 to-orange-600 text-white'
    if (level.includes('A')) return 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
    if (level.includes('B')) return 'bg-blue-600/80 text-white'
    return 'bg-gray-700 text-gray-300'
  }

  return (
    <div className="space-y-4">
      {/* Overall score */}
      <div className="text-center">
        <div className="text-5xl font-extrabold gradient-text">{scoreData.overall}</div>
        <div className="text-sm text-gray-400 mt-1">综合爆款指数</div>
        <div className={`inline-block mt-2 px-4 py-1 rounded-full text-sm font-bold ${getLevelStyle(scoreData.level)}`}>
          {scoreData.level}
        </div>
      </div>

      {/* Dimension scores */}
      <div className="space-y-3">
        {Object.entries(scoreData.dimensions || {}).map(([key, dim]) => (
          <div key={key} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1.5">
                <span>{dim.icon}</span>
                <span className="text-gray-300">{dim.label}</span>
              </div>
              <span className={`font-bold ${getScoreColor(dim.score)}`}>{dim.score}</span>
            </div>
            <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-700"
                style={{ width: `${dim.score}%` }}
              />
            </div>
            <p className="text-xs text-gray-500">{dim.tip}</p>
          </div>
        ))}
      </div>

      {/* Suggestions */}
      {scoreData.suggestions && scoreData.suggestions.length > 0 && (
        <div className="bg-gray-800/50 rounded-xl p-4 space-y-2">
          <div className="text-sm font-medium text-gray-300">💡 优化建议</div>
          {scoreData.suggestions.map((s, i) => (
            <p key={i} className="text-xs text-gray-400">{s}</p>
          ))}
        </div>
      )}
    </div>
  )
}
