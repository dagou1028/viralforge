import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Trends from './pages/Trends'
import Workshop from './pages/Workshop'
import ScriptEditor from './pages/ScriptEditor'
import Dashboard from './pages/Dashboard'
import History from './pages/History'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/trends" element={<Trends />} />
        <Route path="/workshop" element={<Workshop />} />
        <Route path="/script-editor" element={<ScriptEditor />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/history" element={<History />} />
      </Route>
    </Routes>
  )
}

export default App
