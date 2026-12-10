import { projects } from './projects'

export const siteOrigin = new URL(import.meta.env.VITE_SITE_URL || 'https://amarpreet.ca').origin
export const pagePaths = ['/', '/about/', '/things/', ...projects.map(({ path }) => path)]

const name = 'Amarpreet Singh'
const profileImage = 'https://avatars.githubusercontent.com/u/46095869?s=400'
const person = {
  '@type': 'Person',
  '@id': `${siteOrigin}/about/#amarpreet-singh`,
  name,
  alternateName: 'Amar',
  url: `${siteOrigin}/about/`,
  image: profileImage,
  jobTitle: 'Frontend Engineer and Designer',
  worksFor: { '@type': 'Organization', name: 'Fintelics' },
  homeLocation: {
    '@type': 'Place',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Toronto',
      addressRegion: 'Ontario',
      addressCountry: 'CA',
    },
  },
  sameAs: [
    'https://github.com/amarmanhala',
    'https://www.linkedin.com/in/hyumanamar/',
    'https://x.com/amarsinghca',
  ],
}

export default function PageMetadata({ pathname }: { pathname: string }) {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  const project = projects.find((item) => item.path === path)
  const about = path === '/about/'
  const things = path === '/things/'
  const canonical = new URL(path, siteOrigin).href
  const title = things ? `Things | ${name}` : project
    ? `${project.name} | iOS Design & SwiftUI Case Study by ${name}`
    : about
      ? `About ${name} | Toronto Frontend Engineer & Designer`
      : `${name} | Frontend Engineer & Designer in Toronto`
  const description = things ? 'A collection of the tools and gear behind Amarpreet Singh’s projects.' : project
    ? `How ${name} designed and built KinApp, a native SwiftUI iPhone app for world clocks, time-zone reminders, widgets, and urgent alarms.`
    : about
      ? `${name} is a frontend engineer and designer in Toronto, Ontario, Canada, working across design systems, design engineering, AI workflows, code review, and mentoring.`
      : `Portfolio of ${name}, a frontend engineer and designer in Toronto, Ontario, Canada. Explore React and TypeScript work, native iOS design, and KinApp.`
  const image = project ? new URL(project.icon, siteOrigin).href : profileImage
  const imageAlt = project ? `${project.name} app icon` : `${name}’s GitHub profile image`
  const schema = project ? {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${project.name}: ${project.caseStudy.title}`,
    description,
    url: canonical,
    image,
    author: person,
  } : about ? {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: canonical,
    name: title,
    description,
    mainEntity: person,
  } : {
    '@context': 'https://schema.org',
    '@type': things ? 'CollectionPage' : 'WebSite',
    url: canonical,
    name: things ? title : name,
    description,
    publisher: person,
  }

  if (!pagePaths.includes(path)) return <meta name="robots" content="noindex" />

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <link rel="canonical" href={canonical} />
      <meta property="og:site_name" content={name} />
      <meta property="og:type" content={project ? 'article' : about ? 'profile' : 'website'} />
      <meta property="og:locale" content="en_CA" />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content={imageAlt} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={imageAlt} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
      }} />
    </>
  )
}
