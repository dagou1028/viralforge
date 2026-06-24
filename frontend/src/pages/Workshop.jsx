import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { generateAPI } from '../services/api'

const STEPS = [
  { id: 1, label: '选题', icon: '💡' },
  { id: 2, label: '配置', icon: '⚙️' },
  { id: 3, label: 'AI生成', icon: '🤖' },
]

const STYLES = [
  { id: '混剪', icon: '✂️', desc: '快节奏剪辑' },
  { id: '口播', icon: '🎤', desc: '人物讲述' },
  { id: 'Vlog', icon: '📹', desc: '生活记录' },
  { id: '动画', icon: '🎨', desc: '动画呈现' },
  { id: '剧情', icon: '🎭', desc: '故事演绎' },
]

const VOICES = [
  { id: '激昂', icon: '🔥', desc: '热血高能' },
  { id: '温柔', icon: '🌸', desc: '舒缓亲切' },
  { id: '幽默', icon: '😄', desc: '风趣搞笑' },
  { id: 'AI旁白', icon: '🤖', desc: '专业叙述' },
  { id: '无配音', icon: '🔇', desc: '纯画面' },
]

const QUALITIES = [
  { id: '720p', icon: '📱', desc: '流畅' },
  { id: '1080p', icon: '🖥️', desc: '高清' },
  { id: '2K', icon: '🎯', desc: '超清' },
]

const DURATIONS = [
  { id: 15, label: '15秒', icon: '⚡' },
  { id: 30, label: '30秒', icon: '📱' },
  { id: 60, label: '60秒', icon: '📺' },
  { id: 180, label: '3分钟', icon: '🎬' },
]

const GENERATING_MESSAGES = [
  '正在连接 DeepSeek AI...',
  'AI 分析主题，匹配爆款模板...',
  '正在编写分镜脚本...',
  '生成旁白文案和情绪标记...',
  '增强视频提示词，注入爆款特征...',
  '预测爆款潜力评分...',
  '合成最终视频...',
]

export default function Workshop() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [prompt, setPrompt] = useState('')
  const [category, setCategory] = useState('')
  const [style, setStyle] = useState('混剪')
  const [voice, setVoice] = useState('AI旁白')
  const [quality, setQuality] = useState('1080p')
  const [duration, setDuration] = useState(30)
  const [turbo, setTurbo] = useState(true)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [presets, setPresets] = useState([])
  const [genMessage, setGenMessage] = useState('')

  useEffect(() => {
    // Load clone prompt if coming from parser
    const clone = localStorage.getItem('clonePrompt')
    if (clone) setPrompt(clone)

    // Load presets
    generateAPI.getPresets().then(res => {
      setPresets(res.data.presets || [])
    }).catch(() => {})
  }, [])

  const handlePresetClick = (preset) => {
    setPrompt(preset.prompt)
    setStyle(preset.style)
    setVoice(preset.voice)
    setQuality(preset.quality)
    setDuration(preset.duration)
    setStep(2)
    setError('')
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('请输入视频描述或选择演示案例')
      return
    }
    setError('')
    setLoading(true)
    setStep(3)
    setResult(null)

    // Cycling progress messages
    let msgIdx = 0
    const msgInterval = setInterval(() => {
      setGenMessage(GENERATING_MESSAGES[msgIdx % GENERATING_MESSAGES.length])
      msgIdx++
    }, 1500)

    try {
      const res = await generateAPI.generateVideo({
        prompt: prompt.trim(),
        category: category || null,
        style,
        voice,
        quality,
        duration,
        turbo,
      })

      clearInterval(msgInterval)
      setResult(res.data)

      // Save to localStorage for history
      const history = JSON.parse(localStorage.getItem('videos') || '[]')
      history.unshift({ ...res.data, created_at: new Date().toISOString() })
      localStorage.setItem('videos', JSON.stringify(history.slice(0, 20)))
      localStorage.removeItem('clonePrompt')
    } catch (err) {
      clearInterval(msgInterval)
      const detail = err.response?.data?.detail || '生成失败，请检查网络后重试'
      setError(detail)
      setStep(2)
    } finally {
      setLoading(false)
      setGenMessage('')
    }
  }

  const handleReset = () => {
    setStep(1)
    setResult(null)
    setPrompt('')
    setGenMessage('')
    setError('')
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold">
          <span className="gradient-text">AI</span> 视频创作工坊
        </h1>
        <p className="text-gray-400">
          选题 → AI编剧 → 配置 → 生成 → 评分，DeepSeek 驱动智能创作
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2">
        {STEPS.map((s, idx) => (
          <div key={s.id} className="flex items-center gap-2">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              step === s.id
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                : step > s.id
                ? 'bg-green-600/20 text-green-400 border border-green-500/30'
                : 'bg-gray-800/50 text-gray-500'
            }`}>
              <span>{s.icon}</span>
              <span>{s.label}</span>
            </div>
            {idx < STEPS.length - 1 && <span className="text-gray-700">→</span>}
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Step 1: Topic + Demo Presets */}
      {step === 1 && (
        <div className="space-y-6">
          {/* Demo presets */}
          {presets.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-sm font-medium text-gray-400 mb-3">
                🎯 演示案例 — 点击一键填充（答辩用）
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {presets.map(p => (
                  <button
                    key={p.id}
                    onClick={() => handlePresetClick(p)}
                    className="text-left p-4 bg-gray-800/50 border border-gray-700/30 rounded-xl
                               hover:border-blue-500/40 hover:bg-gray-800/80 transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">{p.icon}</span>
                      <span className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">
                        {p.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2">{p.prompt}</p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-xs bg-gray-700/50 px-1.5 py-0.5 rounded">{p.style}</span>
                      <span className="text-xs bg-gray-700/50 px-1.5 py-0.5 rounded">{p.duration}s</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Manual input */}
          <div className="glass-card p-8 space-y-6">
            <h2 className="text-2xl font-bold">💡 第一步：描述你的视频创意</h2>
            <p className="text-gray-400 text-sm">
              输入你想创作的内容，DeepSeek AI 将自动分析趋势、编写专业脚本、增强提示词
            </p>

            <textarea
              className="input-field min-h-[100px] resize-y"
              placeholder="例如：一只橘猫每天早上准时叫醒主人，但有一天它突然不叫了，主人发现它居然学会了用闹钟..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">视频品类（可选，AI自动识别）</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: '', label: 'AI自动识别' },
                  { id: 'comedy', label: '搞笑' },
                  { id: 'knowledge', label: '知识' },
                  { id: 'pets', label: '萌宠' },
                  { id: 'food', label: '美食' },
                  { id: 'beauty', label: '美妆' },
                  { id: 'tech', label: '科技' },
                  { id: 'story', label: '剧情' },
                  { id: 'vlog', label: 'Vlog' },
                ].map(c => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      category === c.id
                        ? 'bg-blue-600/30 text-blue-300 border border-blue-500/40'
                        : 'bg-gray-800/50 text-gray-400 border border-gray-700/30 hover:border-gray-600'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => { setError(''); setStep(2) }} disabled={!prompt.trim()} className="btn-primary w-full text-lg">
              下一步：配置参数 →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Configuration */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="glass-card p-8 space-y-6">
            <h2 className="text-2xl font-bold">⚙️ 第二步：配置视频参数</h2>

            {/* Prompt review */}
            <div className="bg-gray-800/50 rounded-xl p-4">
              <div className="text-xs text-gray-500 mb-1">创作主题</div>
              <div className="text-sm text-gray-200">{prompt}</div>
            </div>

            {/* Style */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">视频风格</label>
              <div className="grid grid-cols-5 gap-2">
                {STYLES.map(s => (
                  <button key={s.id} onClick={() => setStyle(s.id)}
                    className={`p-3 rounded-xl text-center transition-all ${
                      style === s.id
                        ? 'bg-blue-600/20 border border-blue-500/40 text-white'
                        : 'bg-gray-800/50 border border-gray-700/30 text-gray-400 hover:border-gray-600'
                    }`}>
                    <div className="text-2xl">{s.icon}</div>
                    <div className="text-xs font-medium mt-1">{s.id}</div>
                    <div className="text-xs opacity-60">{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Voice */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">配音</label>
              <div className="grid grid-cols-5 gap-2">
                {VOICES.map(v => (
                  <button key={v.id} onClick={() => setVoice(v.id)}
                    className={`p-3 rounded-xl text-center transition-all ${
                      voice === v.id
                        ? 'bg-purple-600/20 border border-purple-500/40 text-white'
                        : 'bg-gray-800/50 border border-gray-700/30 text-gray-400 hover:border-gray-600'
                    }`}>
                    <div className="text-2xl">{v.icon}</div>
                    <div className="text-xs font-medium mt-1">{v.id}</div>
                    <div className="text-xs opacity-60">{v.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Quality + Duration */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">画质</label>
                <div className="flex gap-2">
                  {QUALITIES.map(q => (
                    <button key={q.id} onClick={() => setQuality(q.id)}
                      className={`flex-1 p-3 rounded-xl text-center transition-all ${
                        quality === q.id
                          ? 'bg-green-600/20 border border-green-500/40 text-white'
                          : 'bg-gray-800/50 border border-gray-700/30 text-gray-400 hover:border-gray-600'
                      }`}>
                      <div className="text-xl">{q.icon}</div>
                      <div className="text-sm font-medium">{q.id}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">时长</label>
                <div className="flex gap-2">
                  {DURATIONS.map(d => (
                    <button key={d.id} onClick={() => setDuration(d.id)}
                      className={`flex-1 p-3 rounded-xl text-center transition-all ${
                        duration === d.id
                          ? 'bg-orange-600/20 border border-orange-500/40 text-white'
                          : 'bg-gray-800/50 border border-gray-700/30 text-gray-400 hover:border-gray-600'
                      }`}>
                        <div className="text-xl">{d.icon}</div>
                        <div className="text-sm font-medium">{d.label}</div>
                      </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Turbo toggle */}
            <div className="flex items-center justify-between bg-gray-800/30 rounded-xl p-4">
              <div>
                <div className="text-sm font-medium text-white">⚡ 极速模式</div>
                <div className="text-xs text-gray-400">跳过外网AI图片，直接合成电影级视频（推荐）</div>
              </div>
              <button
                onClick={() => setTurbo(!turbo)}
                className={`relative w-12 h-7 rounded-full transition-colors ${
                  turbo ? 'bg-green-600' : 'bg-gray-600'
                }`}
              >
                <div className={`absolute top-0.5 w-6 h-6 bg-white rounded-full transition-transform ${
                  turbo ? 'left-5.5 translate-x-0' : 'left-0.5'
                }`} style={{ left: turbo ? '22px' : '2px' }} />
              </button>
            </div>

            <div className="flex gap-3 pt-4">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1">
                返回修改
              </button>
              <button onClick={handleGenerate} disabled={loading} className="btn-primary flex-1 text-lg">
                {turbo ? 'AI极速生成' : 'AI生成视频'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: AI Generation + Result */}
      {step === 3 && (
        <div className="space-y-6">
          {loading ? (
            <div className="glass-card p-12 text-center space-y-6">
              <div className="text-6xl animate-bounce">🤖</div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-white">DeepSeek AI 创作中...</h2>
                <p className="text-blue-400 font-medium animate-pulse">
                  {genMessage || '正在连接 AI...'}
                </p>
              </div>
              <div className="w-64 h-2 bg-gray-800 rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500
                                rounded-full animate-pulse" style={{ width: '70%' }} />
              </div>
              <div className="text-xs text-gray-500">
                全流程：AI编剧 → 提示词增强 → 评分预测 → 视频合成
              </div>
            </div>
          ) : result ? (
            <div className="space-y-6">
              {/* AI Status badge */}
              <div className="flex items-center justify-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  result.ai_generated
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                }`}>
                  {result.ai_generated ? 'DeepSeek AI 编剧' : '离线模式编剧'}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  result.ai_enhanced
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                }`}>
                  {result.ai_enhanced ? 'AI提示词增强' : '基础提示词'}
                </span>
                {result.errors && result.errors.length > 0 && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                    {result.errors.length}个模块离线
                  </span>
                )}
              </div>

              {/* Video player */}
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold mb-4">您的视频</h2>
                <div className="aspect-[9/16] max-w-sm mx-auto bg-gray-900 rounded-xl overflow-hidden relative">
                  {result.video.video_url ? (
                    <video
                      src={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}${result.video.video_url}`}
                      controls
                      autoPlay
                      loop
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      <div className="text-center">
                        <div className="text-4xl mb-2">🎬</div>
                        <p className="text-sm">视频生成中...</p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-center gap-3 mt-3">
                  <p className="text-xs text-gray-500">
                    AI生成视频 | {result.script.total_scenes}个场景 | {result.video.config?.duration || 30}秒
                  </p>
                  {result.video.video_url && (
                    <a
                      href={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}${result.video.video_url}`}
                      download
                      className="text-xs text-blue-400 hover:text-blue-300"
                    >
                      下载视频
                    </a>
                  )}
                </div>
              </div>

              {/* Script preview */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">AI生成脚本</h2>
                  <button
                    onClick={() => {
                      localStorage.setItem('currentScript', JSON.stringify(result.script))
                      navigate('/script-editor')
                    }}
                    className="btn-secondary text-sm py-1.5 px-3"
                  >
                    打开分镜编辑器
                  </button>
                </div>
                <div className="text-sm text-gray-300 space-y-1">
                  <p><strong>标题：</strong>{result.script.title}</p>
                  <p><strong>结构：</strong>{result.script.template_used}</p>
                  <p><strong>情绪：</strong>{result.script.emotion_curve}</p>
                  <p><strong>镜头数：</strong>{result.script.total_scenes} 个</p>
                </div>

                {/* Scene preview */}
                {result.script.scenes && result.script.scenes.length > 0 && (
                  <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
                    {result.script.scenes.slice(0, 5).map((scene, i) => (
                      <div key={i} className="flex items-start gap-3 bg-gray-800/50 rounded-lg p-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600/30 text-blue-400
                                       flex items-center justify-center text-xs font-bold">
                          {scene.scene_number}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs text-gray-300">{scene.description}</div>
                          <div className="text-xs text-blue-400 italic mt-1">"{scene.narration}"</div>
                        </div>
                      </div>
                    ))}
                    {result.script.scenes.length > 5 && (
                      <p className="text-xs text-gray-500 text-center">
                        ...共 {result.script.scenes.length} 个镜头，点击上方按钮查看全部
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Enhanced prompt */}
              <div className="glass-card p-6">
                <h2 className="text-xl font-bold mb-3">AI增强提示词</h2>
                <pre className="text-sm text-gray-300 whitespace-pre-wrap bg-gray-900/50 rounded-xl p-4 font-sans">
                  {result.enhanced_prompt}
                </pre>
              </div>

              {/* Viral score */}
              {result.virality_score && (
                <div className="glass-card p-6">
                  <h2 className="text-xl font-bold mb-4">爆款潜力评分</h2>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center bg-gray-800/50 rounded-xl p-4">
                      <div className="text-3xl font-bold text-blue-400">
                        {result.virality_score.hook_score || '--'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">钩子吸引力</div>
                    </div>
                    <div className="text-center bg-gray-800/50 rounded-xl p-4">
                      <div className="text-3xl font-bold text-purple-400">
                        {result.virality_score.completion_prediction || '--'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">完播率预测</div>
                    </div>
                    <div className="text-center bg-gray-800/50 rounded-xl p-4">
                      <div className="text-3xl font-bold text-pink-400">
                        {result.virality_score.shareability || '--'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">分享潜力</div>
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <span className={`text-lg font-bold ${
                      (result.virality_score.overall || 0) >= 85 ? 'text-red-400' :
                      (result.virality_score.overall || 0) >= 75 ? 'text-yellow-400' : 'text-blue-400'
                    }`}>
                      {result.virality_score.level || 'B'}级 — 综合 {result.virality_score.overall || '--'} 分
                    </span>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={handleReset} className="btn-secondary flex-1">重新创作</button>
                <button onClick={handleReset} className="btn-primary flex-1">继续创作</button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
