import { useEffect, useRef, useState } from 'react'
import Markdown from 'markdown-to-jsx'
import { Link, useLocation } from 'react-router'
import CaseStudyScreens from './CaseStudyScreens'
import type { CaseStudyScreen, Project } from './projects'
import './ProjectCaseStudy.css'

const sectionId = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function splitSections(markdown: string) {
  const [intro, ...blocks] = markdown.split(/^## /m)
  return {
    intro: intro.trim(),
    sections: blocks.map((block) => {
      const [title, ...lines] = block.trim().split('\n')
      return { title, body: lines.join('\n').trim() }
    }),
  }
}

function ArticleImage({ src, alt }: CaseStudyScreen) {
  if (src.startsWith('/case-studies/tools/')) {
    return <img className="case-study-inline-icon" src={src} alt="" width="20" height="20" decoding="async" />
  }

  return (
    <a className="case-study-shot" href={src} target="_blank" rel="noreferrer" title="Open screenshot in a new tab">
      <img src={src} alt={alt} width="800" height="1738" loading="lazy" decoding="async" />
    </a>
  )
}

const markdownOptions = {
  disableParsingRawHTML: true,
  slugify: sectionId,
  overrides: { img: ArticleImage },
}

export default function ProjectCaseStudy({ project }: { project: Project }) {
  const scrollRef = useRef<HTMLElement>(null)
  const [activeSection, setActiveSection] = useState<string>()
  const { hash } = useLocation()
  const { title, summary, markdown, sectionScreens } = project.caseStudy
  const { intro, sections } = splitSections(markdown)

  useEffect(() => {
    const previousTitle = document.title
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previousDescription = description?.content
    document.title = `${project.name} — ${title}`
    if (description) description.content = summary
    return () => {
      document.title = previousTitle
      if (description && previousDescription !== undefined) description.content = previousDescription
    }
  }, [project.name, title, summary])

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return

    const headings = Array.from(scroller.querySelectorAll('.case-study-prose > section > h2[id]'))
    let frame = 0

    const updateSection = () => {
      frame = 0
      const readingLine = scroller.getBoundingClientRect().top + 100
      const atBottom = scroller.scrollTop > 0 &&
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 2
      const heading = atBottom
        ? headings.at(-1)
        : headings.findLast((item) => item.getBoundingClientRect().top <= readingLine)
      setActiveSection((heading ?? headings[0])?.id)
    }

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateSection)
    }

    updateSection()
    scroller.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.cancelAnimationFrame(frame)
      scroller.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [markdown])

  return (
    <main className="case-study" ref={scrollRef}>
      <div className="case-study-shell">
        <div className="case-study-topbar">
          <Link className="case-study-back" to="/">← Back to portfolio</Link>
          <img src={project.icon} alt={`${project.name} app icon`} width="44" height="44" />
        </div>
        <article>
          <header className="case-study-hero">
            <span className="case-study-type-label">{project.type}</span>
            <h1>{title}</h1>
            <p>{summary}</p>
          </header>
          <div className="case-study-layout">
            <nav className="case-study-contents" aria-label="On this page">
              <p>On this page</p>
              <ul>
                {sections.map(({ title: heading }) => {
                  const id = sectionId(heading)
                  return (
                    <li key={id}>
                      <a href={`#${id}`} aria-current={activeSection === id ? 'location' : undefined}>{heading}</a>
                    </li>
                  )
                })}
              </ul>
            </nav>
            <div className="case-study-prose">
              {intro && <Markdown options={markdownOptions}>{intro}</Markdown>}
              {sections.map(({ title: heading, body }) => {
                const id = sectionId(heading)
                const screens = sectionScreens?.[id]
                return (
                  <section key={id} aria-labelledby={id}>
                    <h2 id={id}>{heading}</h2>
                    {body && <Markdown options={markdownOptions}>{body}</Markdown>}
                    {screens && <CaseStudyScreens screens={screens} label={`${heading} gallery`} />}
                  </section>
                )
              })}
              <footer className="case-study-end">
                <Link to="/">← Back to selected work</Link>
              </footer>
            </div>
          </div>
        </article>
      </div>
    </main>
  )
}
