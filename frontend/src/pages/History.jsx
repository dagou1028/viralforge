import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function History() {
  const navigate = useNavigate()
  const [videos, setVideos] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const saved = localStorage.getItem('videos')
    if (saved) {
      try {
        setVideos(JSON.parse(saved))
      } catch {}
    }
  }, [])

  const filtered = filter === 'all'
    ? videos
    : videos.filter(v => (v.virality_score?.overall || 0) >= parseInt(filter))

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold">📁 创作历史</h1>
        <p className="text-gray-400">查看所有创作记录和爆款评分</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: '📋 全部' },
          { id: '85', label: '🔥 S级 (≥85)' },
          { id: '75', label: '⭐ A级 (≥75)' },
          { id: '65', label: '👍 B级 (≥65)' },
        ].map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f.id
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                : 'bg-gray-800/50 text-gray-400 border border-gray-700/30 hover:border-gray-600'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="text-lg font-bold text-gray-400 mb-2">
            {videos.length === 0 ? '还没有创作记录' : '没有符合筛选条件的结果'}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {videos.length === 0 ? '去创作工坊生成你的第一条视频' : '试试调整筛选条件'}
          </p>
          <button onClick={() => navigate('/workshop')} className="btn-primary">
            去创作
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((v, i) => (
            <div key={i} className="glass-card p-5 hover:border-gray-700/80 transition-all">
              <div className="flex items-start gap-4">
                {/* Thumbnail */}
                <div className="flex-shrink-0 w-24 h-36 bg-gray-900 rounded-lg overflow-hidden">
                  <video src={v.video?.video_url} className="w-full h-full object-cover" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 space-y-2">
                  <h3 className="font-bold text-white truncate">
                    {v.script?.title || '未命名视频'}
                  </h3>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="bg-gray-800/80 px-2 py-0.5 rounded-lg">
                      {v.video?.config?.style || '未知风格'}
                    </span>
                    <span className="bg-gray-800/80 px-2 py-0.5 rounded-lg">
                      {v.video?.config?.duration || 0}秒
                    </span>
                    <span className="bg-gray-800/80 px-2 py-0.5 rounded-lg">
                      {v.video?.config?.quality || '1080p'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    镜头数：{v.script?.total_scenes || 0} · 生成时间：{v.created_at ? new Date(v.created_at).toLocaleString('zh-CN') : ''}
                  </div>

                  {/* Score bar */}
                  {v.virality_score && (
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-bold ${
                        v.virality_score.overall >= 80 ? 'text-red-400' :
                        v.virality_score.overall >= 65 ? 'text-yellow-400' : 'text-blue-400'
                      }`}>
                        {v.virality_score.level}
                      </span>
                      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden max-w-[200px]">
                        <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                          style={{ width: `${v.virality_score.overall}%` }} />
                      </div>
                      <span className="text-sm text-gray-400">{v.virality_score.overall}分</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-center text-xs text-gray-600">
        共 {filtered.length} 条记录（原型阶段数据存储在浏览器本地）
      </div>
    </div>
  )
}
