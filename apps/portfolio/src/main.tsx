import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './index.css'
import App from './App.tsx'
import ProjectCaseStudy from './ProjectCaseStudy.tsx'
import { projects } from './projects'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        {projects.map((project) => (
          <Route key={project.path} path={project.path} element={<ProjectCaseStudy project={project} />} />
        ))}
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
