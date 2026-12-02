import { useEffect } from 'react'
import { Link } from 'react-router'
import kinAppIcon from './assets/kinapp-icon.png'

export default function KinAppCaseStudy() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'KinApp — Amar’s Portfolio'
    return () => { document.title = previousTitle }
  }, [])

  return (
    <main className="case-study">
      <Link to="/">← Back to portfolio</Link>
      <header className="case-study-header">
        <img src={kinAppIcon} alt="" width="80" height="80" />
        <h1>KinApp</h1>
      </header>
    </main>
  )
}
