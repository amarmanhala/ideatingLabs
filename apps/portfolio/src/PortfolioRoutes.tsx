import { lazy, Suspense } from 'react'
import type { ComponentType } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import App from './App'
import PageMetadata from './PageMetadata'
import { projects } from './projects'
import type { Project } from './projects'

export const loadProjectCaseStudy = () => import('./ProjectCaseStudy')
const LazyProjectCaseStudy = lazy(loadProjectCaseStudy)

export default function PortfolioRoutes({ CaseStudy = LazyProjectCaseStudy }: {
  CaseStudy?: ComponentType<{ project: Project }>
}) {
  const { pathname } = useLocation()

  return (
    <>
      <PageMetadata pathname={pathname} />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/about/" element={<App />} />
        {projects.map((project) => (
          <Route key={project.path} path={project.path} element={(
            <Suspense fallback={<main className="case-study-loading" role="status">Loading case study…</main>}>
              <CaseStudy project={project} />
            </Suspense>
          )} />
        ))}
      </Routes>
    </>
  )
}
