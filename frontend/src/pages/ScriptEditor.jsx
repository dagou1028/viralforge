import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function ScriptEditor() {
  const navigate = useNavigate()
  const [script, setScript] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem('currentScript')
    if (saved) {
      try {
        setScript(JSON.parse(saved))
      } catch {
        navigate('/workshop')
      }
    } else {
      navigate('/workshop')
    }
  }, [])

  if (!script) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center text-gray-400">
          <div className="text-6xl mb-4">📝</div>
          <p>没有正在编辑的脚本</p>
          <button onClick={() => navigate('/workshop')} className="btn-primary mt-4">
            去创作工坊
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold">📝 AI全流程编剧</h1>
        <p className="text-gray-400">逐镜调整脚本、旁白、情绪标记</p>
      </div>

      {/* Script overview */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold mb-4">{script.title}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div className="bg-gray-800/50 rounded-xl p-3 text-center">
            <div className="text-gray-500">时长</div>
            <div className="font-bold text-white">{script.duration}秒</div>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-3 text-center">
            <div className="text-gray-500">风格</div>
            <div className="font-bold text-white">{script.style}</div>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-3 text-center">
            <div className="text-gray-500">镜头数</div>
            <div className="font-bold text-white">{script.total_scenes}</div>
          </div>
          <div className="bg-gray-800/50 rounded-xl p-3 text-center">
            <div className="text-gray-500">结构</div>
            <div className="font-bold text-white">{script.template_used}</div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="bg-gray-800/80 px-2 py-1 rounded-lg">🎣 {script.hook.type}</span>
          <span className="bg-gray-800/80 px-2 py-1 rounded-lg">📈 {script.emotion_curve}</span>
          <span className="bg-gray-800/80 px-2 py-1 rounded-lg">🎵 {script.bgm_suggestion?.name}</span>
        </div>
      </div>

      {/* Scene cards */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold">🎬 分镜列表</h2>
        {script.scenes.map((scene) => (
          <div key={scene.scene_number} className="glass-card p-5 hover:border-gray-700/80 transition-all">
            <div className="flex items-start gap-4">
              {/* Scene number badge */}
              <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                scene.type === 'opening' ? 'bg-red-500/20 text-red-400' :
                scene.type === 'build_up' ? 'bg-blue-500/20 text-blue-400' :
                scene.type === 'climax' ? 'bg-purple-500/20 text-purple-400' :
                'bg-green-500/20 text-green-400'
              }`}>
                {scene.scene_number}
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    scene.type === 'opening' ? 'bg-red-500/10 text-red-300' :
                    scene.type === 'build_up' ? 'bg-blue-500/10 text-blue-300' :
                    scene.type === 'climax' ? 'bg-purple-500/10 text-purple-300' :
                    'bg-green-500/10 text-green-300'
                  }`}>
                    {scene.type === 'opening' ? '开场' :
                     scene.type === 'build_up' ? '发展' :
                     scene.type === 'climax' ? '高潮' : '结尾'}
                  </span>
                  <span className="text-xs text-gray-500">{scene.estimated_duration_sec}秒</span>
                  <span className="text-xs text-gray-500">情绪：{scene.emotion}</span>
                </div>

                <div>
                  <div className="text-xs text-gray-500 mb-1">🎥 画面描述</div>
                  <p className="text-sm text-gray-200">{scene.description}</p>
                </div>

                <div>
                  <div className="text-xs text-gray-500 mb-1">🎤 旁白</div>
                  <p className="text-sm text-blue-300 italic">"{scene.narration}"</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={() => navigate('/workshop')} className="btn-secondary flex-1">
          ← 返回工坊
        </button>
        <button onClick={() => {
          localStorage.removeItem('currentScript')
          navigate('/workshop')
        }} className="btn-primary flex-1">
          ✨ 确认脚本，生成视频
        </button>
      </div>
    </div>
  )
}
