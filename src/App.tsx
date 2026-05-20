import { HashRouter, Routes, Route } from 'react-router-dom'
import { DataStoreProvider } from './data/useDataStore'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { DashboardPage } from './pages/DashboardPage'
import { MeteoDetail }       from './pages/detail/MeteoDetail'
import { MolgoraDetail }     from './pages/detail/MolgoraDetail'
import { LagoDetail }        from './pages/detail/LagoDetail'
import { AriaEsternaDetail } from './pages/detail/AriaEsternaDetail'
import { AriaInternaDetail } from './pages/detail/AriaInternaDetail'
import { RumoreDetail }      from './pages/detail/RumoreDetail'

export default function App() {
  return (
    <HashRouter>
      <DataStoreProvider>
        <Header />
        <Routes>
          <Route path="/"            element={<DashboardPage />} />
          <Route path="/meteo"       element={<MeteoDetail />} />
          <Route path="/molgora"     element={<MolgoraDetail />} />
          <Route path="/lago"        element={<LagoDetail />} />
          <Route path="/aria-esterna" element={<AriaEsternaDetail />} />
          <Route path="/aria-interna" element={<AriaInternaDetail />} />
          <Route path="/rumore"      element={<RumoreDetail />} />
        </Routes>
        <Footer />
      </DataStoreProvider>
    </HashRouter>
  )
}
