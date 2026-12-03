import { Route, Routes, useLocation } from 'react-router'
import App from './App'
import PageMetadata from './PageMetadata'
import ProjectCaseStudy from './ProjectCaseStudy'
import { projects } from './projects'

export default function PortfolioRoutes() {
  const { pathname } = useLocation()

  return (
    <>
      <PageMetadata pathname={pathname} />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/about/" element={<App />} />
        {projects.map((project) => (
          <Route key={project.path} path={project.path} element={<ProjectCaseStudy project={project} />} />
        ))}
      </Routes>
    </>
  )
}
