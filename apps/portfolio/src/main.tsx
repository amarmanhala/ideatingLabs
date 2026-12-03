import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import PortfolioRoutes from './PortfolioRoutes'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <PortfolioRoutes />
    </BrowserRouter>
  </StrictMode>
)

if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
