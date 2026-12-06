import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import PortfolioRoutes, { loadProjectCaseStudy } from './PortfolioRoutes'

export { pagePaths, siteOrigin } from './PageMetadata'
export { projects } from './projects'

const { default: ProjectCaseStudy } = await loadProjectCaseStudy()

export function renderPage(path: string) {
  return renderToString(
    <StaticRouter location={path}>
      <div id="root"><PortfolioRoutes CaseStudy={ProjectCaseStudy} /></div>
    </StaticRouter>,
  )
}
