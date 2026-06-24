import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { userAPI } from '../services/api'

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })
  const [stats, setStats] = useState(null)
  const [videos, setVideos] = useState([])

  useEffect(() => {
    // Load videos from localStorage
    const saved = localStorage.getItem('videos')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setVideos(parsed.slice(0, 10))
      } catch {}
    }

    // Try loading from API
    userAPI.getDashboard().then(res => {
      setStats(res.data.stats)
    }).catch(() => {})
  }, [])

  const avgScore = videos.length > 0
    ? Math.round(videos.reduce((sum, v) => sum + (v.virality_score?.overall || 0), 0) / videos.length)
    : 0

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-6xl">🔒</div>
          <h2 className="text-2xl font-bold text-gray-400">请先登录</h2>
          <button onClick={() => navigate('/login')} className="btn-primary">
            去登录
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold">📊 我的仪表盘</h1>
        <p className="text-gray-400">欢迎回来，{user.username}！查看你的创作概览</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: '🎬', label: '创作视频', value: videos.length, color: 'from-blue-500 to-cyan-500' },
          { icon: '📊', label: '平均评分', value: avgScore || '--', color: 'from-purple-500 to-pink-500' },
          { icon: '🏆', label: '最高评分', value: videos.length > 0 ? Math.max(...videos.map(v => v.virality_score?.overall || 0)) : '--', color: 'from-orange-500 to-red-500' },
          { icon: '🔥', label: 'S级作品', value: videos.filter(v => (v.virality_score?.overall || 0) >= 85).length, color: 'from-green-500 to-emerald-500' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-5 text-center">
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} text-2xl mb-3`}>
              {stat.icon}
            </div>
            <div className="text-3xl font-bold text-white">{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent videos */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">📁 最近创作</h2>
          <button onClick={() => navigate('/history')} className="text-sm text-blue-400 hover:text-blue-300">
            查看全部 →
          </button>
        </div>

        {videos.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-5xl mb-4">🎬</div>
            <h3 className="text-lg font-bold text-gray-400 mb-2">还没有作品</h3>
            <p className="text-sm text-gray-500 mb-4">去创作工坊生成你的第一条爆款视频吧</p>
            <button onClick={() => navigate('/workshop')} className="btn-primary">
              开始创作
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.slice(0, 6).map((v, i) => (
              <div key={i} className="glass-card p-4 hover:border-gray-700/80 transition-all group cursor-pointer"
                onClick={() => {/* navigate to video detail */}}>
                <div className="aspect-[9/16] bg-gray-900 rounded-lg mb-3 overflow-hidden">
                  <video src={v.video?.video_url} className="w-full h-full object-cover" />
                </div>
                <div className="text-sm font-medium text-white truncate">
                  {v.script?.title || '未命名视频'}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-xs font-bold ${
                    (v.virality_score?.overall || 0) >= 80 ? 'text-red-400' :
                    (v.virality_score?.overall || 0) >= 65 ? 'text-yellow-400' : 'text-blue-400'
                  }`}>
                    {v.virality_score?.level || '评分中'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {v.created_at ? new Date(v.created_at).toLocaleDateString('zh-CN') : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
