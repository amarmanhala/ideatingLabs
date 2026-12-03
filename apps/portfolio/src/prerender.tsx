import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import PortfolioRoutes from './PortfolioRoutes'

export { pagePaths, siteOrigin } from './PageMetadata'

export function renderPage(path: string) {
  return renderToString(
    <StaticRouter location={path}>
      <div id="root"><PortfolioRoutes /></div>
    </StaticRouter>,
  )
}
