import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@openai/apps-sdk-ui/components/Button'
import { TextLink } from '@openai/apps-sdk-ui/components/TextLink'
import './Things.css'

const categories = ['All', 'Gear', 'Development', 'AI'] as const
type Category = (typeof categories)[number]

const items: { name: string; category: Exclude<Category, 'All'>; image: string; note: string }[] = [
  { name: 'iPhone Air', category: 'Gear', image: 'iphone.webp', note: 'Where I test how KinApp feels on a real device.' },
  { name: 'Xcode', category: 'Development', image: 'xcode.webp', note: 'Where I set up KinApp and built it for iPhone.' },
  { name: 'Codex', category: 'AI', image: 'codex.webp', note: 'For turning a project plan into features I can try on my phone.' },
  { name: 'Terminal', category: 'Development', image: 'terminal.webp', note: 'For running builds between changes.' },
  { name: 'SwiftUI', category: 'Development', image: 'swiftui.png', note: 'Native sheets, lists, and pickers for KinApp.' },
  { name: 'ChatGPT', category: 'AI', image: 'chatgpt.webp', note: 'Where I talked through the idea for a hometown clock.' },
]

export default function Things() {
  const [category, setCategory] = useState<Category>('All')
  const visibleItems = category === 'All' ? items : items.filter((item) => item.category === category)

  return (
    <main className="things-page">
      <div className="things-shell">
        <header>
          <TextLink as={Link} className="things-back" to="/" underline={false}>← Portfolio</TextLink>
          <h1>Things<span aria-hidden="true">.</span></h1>
          <p className="things-intro">A collection of tools and gear I use to make things.</p>
        </header>

        <div className="things-filters" role="group" aria-label="Filter things by category">
          {categories.map((option) => (
            <Button key={option} color="secondary" variant={option === category ? 'solid' : 'outline'} size="lg" type="button" aria-pressed={option === category} onClick={() => setCategory(option)}>
              {option}
            </Button>
          ))}
        </div>

        <p className="things-status" role="status">{visibleItems.length} {visibleItems.length === 1 ? 'thing' : 'things'}</p>
        <ul className="things-grid" aria-label="Things collection">
          {visibleItems.map((item) => (
            <li key={item.name}>
              <div className="things-image" data-category={item.category}>
                <img src={`/case-studies/tools/${item.image}`} alt="" width="128" height="128" />
              </div>
              <h2>{item.name}</h2>
              <p>{item.note}</p>
            </li>
          ))}
        </ul>

        <footer className="things-footer">
          <TextLink as={Link} to="/work/kinapp/">See how I used these to build KinApp <span aria-hidden="true">↗</span></TextLink>
        </footer>
      </div>
    </main>
  )
}
