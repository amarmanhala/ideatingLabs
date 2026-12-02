import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './index.css'
import App from './App.tsx'
import KinAppCaseStudy from './KinAppCaseStudy.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/work/kinapp" element={<KinAppCaseStudy />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
