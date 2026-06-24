import { useState, useEffect } from 'react'
import { trendsAPI } from '../services/api'
import TrendBanner from '../components/TrendBanner'

export default function Trends() {
  const [hotCategories, setHotCategories] = useState([])
  const [risingTopics, setRisingTopics] = useState([])
  const [urgentCount, setUrgentCount] = useState(0)
  const [recommendation, setRecommendation] = useState(null)
  const [parseUrl, setParseUrl] = useState('')
  const [parseResult, setParseResult] = useState(null)
  const [parsing, setParsing] = useState(false)
  const [activeTab, setActiveTab] = useState('radar')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [hotRes, risingRes, recRes] = await Promise.all([
        trendsAPI.getHotTopics(),
        trendsAPI.getRisingTopics(),
        trendsAPI.getTemplates(),
      ])
      setHotCategories(hotRes.data.hot_categories || [])
      setRisingTopics(risingRes.data.rising_topics || [])
      setUrgentCount(risingRes.data.urgent_count || 0)
      // Get a recommendation
      try {
        const rec = await trendsAPI.getHotTopics() // reuse for now
        setRecommendation(rec.data)
      } catch {}
    } catch (err) {
      console.error('Failed to load trends:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleParse = async () => {
    if (!parseUrl.trim()) return
    setParsing(true)
    setParseResult(null)
    try {
      const res = await trendsAPI.parseVideo(parseUrl)
      setParseResult(res.data.result)
    } catch (err) {
      console.error('Parse failed:', err)
    } finally {
      setParsing(false)
    }
  }

  const urgencyColors = {
    urgent: 'bg-red-500/20 text-red-400 border-red-500/30',
    soon: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    watch: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="text-6xl animate-bounce">📡</div>
          <p className="text-gray-400">正在加载趋势数据...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold">📡 趋势雷达</h1>
        <p className="text-gray-400">热点预警 + 爆款拆解，发现下一个风口</p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-2 border-b border-gray-800 pb-2">
        {[
          { id: 'radar', label: '📡 热点预警', count: urgentCount },
          { id: 'templates', label: '📋 爆款公式' },
          { id: 'parser', label: '🕵️ 爆款拆解' },
          { id: 'recommend', label: '🎯 智能推荐' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-gray-800 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count > 0 && (
              <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'radar' && (
        <div className="space-y-6">
          {/* Rising topics */}
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              📈 上升话题预警
              <span className="text-sm font-normal text-gray-400">
                （识别正在快速上升但尚未达峰的话题）
              </span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {risingTopics.map((topic, i) => (
                <div key={i} className={`glass-card p-5 border ${urgencyColors[topic.urgency] || 'border-gray-800/50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full border"
                      style={{
                        backgroundColor: topic.urgency === 'urgent' ? 'rgb(239 68 68 / 0.15)' :
                                        topic.urgency === 'soon' ? 'rgb(234 179 8 / 0.15)' : 'rgb(59 130 246 / 0.15)',
                        borderColor: topic.urgency === 'urgent' ? 'rgb(239 68 68 / 0.3)' :
                                     topic.urgency === 'soon' ? 'rgb(234 179 8 / 0.3)' : 'rgb(59 130 246 / 0.3)'
                      }}
                    >
                      {topic.urgency_label}
                    </span>
                    <span className="text-green-400 text-sm font-semibold">{topic.growth_label}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{topic.topic}</h3>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>预计 {topic.predicted_peak_days} 天内达峰</span>
                    <span>📊 {'▁▃▅▇█'.slice(0, Math.min(5, Math.ceil(topic.growth_rate / 50)))}</span>
                  </div>
                  {/* Growth bar */}
                  <div className="mt-3 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all"
                      style={{ width: `${Math.min(100, topic.growth_rate / 2.5)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hot categories */}
          <div>
            <h2 className="text-xl font-bold mb-4">🔥 热门品类</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {hotCategories.map((cat) => (
                <div key={cat.id} className="glass-card p-4 text-center hover:border-gray-700/80 transition-all">
                  <div className="text-3xl mb-2">{cat.icon}</div>
                  <div className="font-bold text-white">{cat.name}</div>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <span className="text-xs text-gray-500">热度</span>
                    <span className="text-sm font-bold text-orange-400">{cat.hot_score}</span>
                    {cat.trend_direction === 'up' && <span className="text-xs">📈</span>}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{cat.template_count} 个爆款公式</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'templates' && (
        <div className="space-y-6">
          <p className="text-gray-400">按品类浏览爆款公式模板，选择适合你的内容结构</p>
          {/* Template list grouped by category */}
          {hotCategories.slice(0, 5).map(cat => (
            <div key={cat.id} className="glass-card p-6">
              <h3 className="text-lg font-bold mb-1">
                {cat.icon} {cat.name}
                <span className="text-sm font-normal text-gray-400 ml-2">{cat.template_count} 个公式</span>
              </h3>
              <div className="text-xs text-gray-500 mb-3">热度 {cat.hot_score} · 趋势 {cat.trend_direction === 'up' ? '📈 上升' : '➡️ 稳定'}</div>
              <button
                onClick={async () => {
                  try {
                    const res = await trendsAPI.getTemplates(cat.id)
                    // Just show the first few templates via a simple prompt
                    const templates = res.data.templates || []
                    alert(templates.slice(0, 3).map(t =>
                      `📋 ${t.name}\n🎣 钩子: ${t.hook}\n📐 结构: ${t.structure}\n🎵 BGM: ${t.bgm_style}`
                    ).join('\n\n'))
                  } catch {}
                }}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                查看公式模板
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'parser' && (
        <div className="space-y-6">
          <div className="glass-card p-8">
            <h2 className="text-xl font-bold mb-2">🕵️ 爆款拆解反推</h2>
            <p className="text-gray-400 mb-6">粘贴抖音爆款视频链接，拆解其脚本结构和创作公式</p>
            <div className="flex gap-3">
              <input
                type="text"
                className="input-field flex-1"
                placeholder="粘贴抖音视频链接... https://v.douyin.com/xxxxx/"
                value={parseUrl}
                onChange={(e) => setParseUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleParse()}
              />
              <button onClick={handleParse} disabled={parsing} className="btn-primary whitespace-nowrap">
                {parsing ? '拆解中...' : '🔍 开始拆解'}
              </button>
            </div>

            {parseResult && (
              <div className="mt-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-gray-800/50 rounded-xl p-4 text-center">
                    <div className="text-2xl mb-1">📐</div>
                    <div className="text-sm text-gray-400">结构类型</div>
                    <div className="font-bold text-white">{parseResult.analysis.structure.name}</div>
                  </div>
                  <div className="bg-gray-800/50 rounded-xl p-4 text-center">
                    <div className="text-2xl mb-1">🎣</div>
                    <div className="text-sm text-gray-400">钩子类型</div>
                    <div className="font-bold text-white">{parseResult.analysis.hook.name}</div>
                  </div>
                  <div className="bg-gray-800/50 rounded-xl p-4 text-center">
                    <div className="text-2xl mb-1">📊</div>
                    <div className="text-sm text-gray-400">预估完播率</div>
                    <div className="font-bold text-green-400">{parseResult.analysis.estimated_completion_rate}%</div>
                  </div>
                </div>

                <div className="bg-gray-800/50 rounded-xl p-5">
                  <h4 className="font-bold text-white mb-2">📋 结构拆解</h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    {parseResult.analysis.structure.segments.map((seg, i) => (
                      <span key={i} className="px-3 py-1.5 bg-gray-700/50 rounded-lg text-sm">
                        {seg}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-800/50 rounded-xl p-5">
                  <h4 className="font-bold text-white mb-2">💡 关键要点</h4>
                  <ul className="space-y-2">
                    {parseResult.key_takeaways.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <span className="text-green-400 mt-0.5">✓</span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-800/30 rounded-xl p-5">
                  <h4 className="font-bold text-white mb-2">🎬 一键复刻公式</h4>
                  <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans">{parseResult.clone_prompt}</pre>
                  <button
                    onClick={() => {
                      localStorage.setItem('clonePrompt', parseResult.clone_prompt)
                      window.location.href = '/workshop'
                    }}
                    className="btn-primary mt-4 text-sm"
                  >
                    🚀 用这个公式去创作
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'recommend' && (
        <div className="space-y-6">
          <div className="text-center">
            <p className="text-gray-400">基于实时趋势数据，推荐最可能爆的话题组合</p>
            <button onClick={async () => {
              try {
                const res = await trendsAPI.getHotTopics()
                alert('趋势数据已刷新！查看雷达标签页获取最新热点预警。')
              } catch {}
            }} className="btn-secondary text-sm mt-4">
              🔄 刷新推荐
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
