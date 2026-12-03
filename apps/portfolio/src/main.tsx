import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import PortfolioRoutes, { loadProjectCaseStudy } from './PortfolioRoutes'
import { projects } from './projects'

const root = document.getElementById('root')!

async function start() {
  const { pathname } = window.location
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  const isCaseStudy = projects.some((project) => project.path === path)
  const CaseStudy = root.hasChildNodes() && isCaseStudy
    ? (await loadProjectCaseStudy()).default
    : undefined
  const app = (
    <StrictMode>
      <BrowserRouter>
        <PortfolioRoutes CaseStudy={CaseStudy} />
      </BrowserRouter>
    </StrictMode>
  )

  if (root.hasChildNodes()) hydrateRoot(root, app)
  else createRoot(root).render(app)
}

void start()
