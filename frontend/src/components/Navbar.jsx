import { Link, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/trends', label: '趋势雷达', icon: '📡' },
  { path: '/workshop', label: '创作工坊', icon: '🎬' },
  { path: '/dashboard', label: '我的仪表盘', icon: '📊' },
  { path: '/history', label: '创作历史', icon: '📁' },
]

export default function Navbar() {
  const location = useLocation()
  const isAuthPage = ['/login', '/register'].includes(location.pathname)

  return (
    <nav className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <span className="text-3xl">🔥</span>
            <span className="text-xl font-bold gradient-text">
              ViralForge
            </span>
            <span className="hidden sm:inline text-xs bg-gradient-to-r from-blue-500 to-purple-500 text-white px-2 py-0.5 rounded-full">
              AI
            </span>
          </Link>

          {/* Nav items */}
          {!isAuthPage && (
            <div className="hidden md:flex items-center gap-1">
              {navItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location.pathname === item.path
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          )}

          {/* Auth buttons */}
          <div className="flex items-center gap-3">
            {isAuthPage ? (
              <Link to="/" className="text-sm text-gray-400 hover:text-white transition-colors">
                返回首页
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
                  登录
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">
                  免费注册
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
