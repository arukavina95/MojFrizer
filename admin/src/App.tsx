import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Kalendar } from './pages/Kalendar'
import { Rezervacije } from './pages/Rezervacije'
import { Usluge } from './pages/Usluge'
import { Frizeri } from './pages/Frizeri'
import { Klijenti } from './pages/Klijenti'
import { Promocije } from './pages/Promocije'
import { Postavke } from './pages/Postavke'
import { Privacy } from './pages/Privacy'
import { Terms } from './pages/Terms'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/kalendar" element={<Kalendar />} />
          <Route path="/rezervacije" element={<Rezervacije />} />
          <Route path="/usluge" element={<Usluge />} />
          <Route path="/frizeri" element={<Frizeri />} />
          <Route path="/klijenti" element={<Klijenti />} />
          <Route path="/promocije" element={<Promocije />} />
          <Route path="/postavke" element={<Postavke />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
