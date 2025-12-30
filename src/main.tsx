import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import Assets from './pages/Assets.tsx'
import Strategies from './pages/Strategies.tsx'
import StrategyBuilder from './pages/StrategyBuilder.tsx'
import AssetView from './pages/AssetView.tsx'
import Layout from './Layout.tsx'
import { Web3Provider } from './provider/Web3Provider.tsx'
import { VerificationProvider } from './context/VerificationContext.tsx'

import ProtectedRoute from './components/ProtectedRoute.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Web3Provider>
      <VerificationProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<App />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/assets" element={<Assets />} />
                <Route path="/assets/view" element={<AssetView />} />
                <Route path="/strategies" element={<Strategies />} />
                <Route path="/strategies/new" element={<StrategyBuilder />} />
                <Route path="/strategies/:strategyId" element={<StrategyBuilder />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </VerificationProvider>
    </Web3Provider>
  </StrictMode>,
)
