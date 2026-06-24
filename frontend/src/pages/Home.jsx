import { Link } from 'react-router-dom'

const features = [
  {
    icon: '📡',
    title: '热点预警雷达',
    desc: '不只展示热榜，更提前识别"正在上升但还没爆"的话题和BGM，让你抢占先发优势。',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: '🕵️',
    title: '爆款拆解反推',
    desc: '粘贴抖音爆款视频链接，自动拆解脚本结构、情绪曲线、前3秒钩子，一键复用公式。',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: '🎬',
    title: 'AI全流程编剧',
    desc: '选题→脚本→文案→情绪标记→分镜→配音→生成视频，像导演一样掌控每个镜头。',
    color: 'from-orange-500 to-red-500',
  },
  {
    icon: '📊',
    title: '爆款预测评分',
    desc: '生成前预估完播率、互动率和综合爆款指数，让数据告诉你哪个版本值得发布。',
    color: 'from-green-500 to-emerald-500',
  },
]

const stats = [
  { num: '20+', label: '爆款公式模板' },
  { num: '6', label: '视频风格' },
  { num: '5', label: '配音风格' },
  { num: '4', label: '评分维度' },
]

export default function Home() {
  return (
    <div className="space-y-24 pb-16">
      {/* Hero section */}
      <section className="pt-12 sm:pt-20 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-gray-900/80 border border-gray-800 rounded-full px-4 py-2 text-sm text-gray-400">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            基于抖音爆款大数据驱动
          </div>

          {/* Main headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-tight">
            不只是<span className="text-white">生成视频</span>
            <br />
            而是<span className="gradient-text">知道什么会火</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            ViralForge 分析全网爆款短视频结构，用数据告诉你"做什么会火"，
            然后一站式帮你完成从选题、编剧到生成的完整创作流程。
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/workshop" className="btn-primary text-lg px-10 py-4 w-full sm:w-auto text-center">
              🎬 开始创作
            </Link>
            <Link to="/trends" className="btn-secondary text-lg px-10 py-4 w-full sm:w-auto text-center">
              📡 查看趋势
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 sm:gap-12 pt-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-white">{stat.num}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section>
        <h2 className="text-3xl font-bold text-center mb-12">
          竞品只会<span className="text-gray-400 line-through">生成</span>
          ，我们帮您<span className="gradient-text">做对</span>
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((feature) => (
            <div key={feature.title} className="glass-card p-8 hover:border-gray-700/80 transition-all duration-300 group">
              <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} text-2xl mb-5 group-hover:scale-110 transition-transform`}>
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="text-center">
        <div className="glass-card p-12 max-w-2xl mx-auto space-y-6">
          <h2 className="text-3xl font-bold">准备好创作下一个爆款了吗？</h2>
          <p className="text-gray-400">免费注册，即刻体验数据驱动的AI视频创作</p>
          <Link to="/register" className="btn-primary inline-block text-lg px-12 py-4">
            🔥 免费开始
          </Link>
        </div>
      </section>
    </div>
  )
}
