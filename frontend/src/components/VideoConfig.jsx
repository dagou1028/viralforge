export default function VideoConfig({ style, setStyle, voice, setVoice, quality, setQuality, duration, setDuration }) {
  const STYLES = [
    { id: '混剪', icon: '✂️' },
    { id: '口播', icon: '🎤' },
    { id: 'Vlog', icon: '📹' },
    { id: '动画', icon: '🎨' },
    { id: '剧情', icon: '🎭' },
  ]

  const VOICES = [
    { id: '激昂', icon: '🔥' },
    { id: '温柔', icon: '🌸' },
    { id: '幽默', icon: '😄' },
    { id: 'AI旁白', icon: '🤖' },
    { id: '无配音', icon: '🔇' },
  ]

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm text-gray-400 mb-2 block">风格</label>
        <div className="flex gap-2">
          {STYLES.map(s => (
            <button key={s.id} onClick={() => setStyle(s.id)}
              className={`px-3 py-2 rounded-lg text-sm ${style === s.id ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400'}`}>
              {s.icon} {s.id}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="text-sm text-gray-400 mb-2 block">配音</label>
        <div className="flex gap-2">
          {VOICES.map(v => (
            <button key={v.id} onClick={() => setVoice(v.id)}
              className={`px-3 py-2 rounded-lg text-sm ${voice === v.id ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400'}`}>
              {v.icon} {v.id}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
