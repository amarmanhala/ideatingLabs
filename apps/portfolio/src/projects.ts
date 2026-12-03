import kinAppIcon from './assets/kinapp-icon.png'
import kinAppPhoneScreen from './assets/kinapp-phone-screen.webp'
import kinAppArticle from './case-studies/kinapp.md?raw'

export type CaseStudyScreen = { src: string; alt: string }

export type Project = {
  name: string
  type: string
  platform: string
  path: `/work/${string}`
  icon: string
  screen: { src: string; width: number; height: number }
  caseStudy: {
    title: string
    summary: string
    markdown: string
    sectionScreens?: Partial<Record<string, CaseStudyScreen[]>>
  }
}

export const projects: readonly Project[] = [
  {
    name: 'KinApp',
    type: 'iOS App',
    platform: 'iOS Mobile',
    path: '/work/kinapp/',
    icon: kinAppIcon,
    screen: { src: kinAppPhoneScreen, width: 560, height: 995 },
    caseStudy: {
      title: 'A clock for the city you call home',
      summary: 'Designing and building KinApp, an iPhone clock and reminder app for people whose lives span time zones.',
      markdown: kinAppArticle,
      sectionScreens: {
        screens: [
          { src: '/case-studies/kinapp/screen-2145.webp', alt: 'KinApp launch screen' },
          { src: '/case-studies/kinapp/screen-2146.webp', alt: 'Onboarding introduces the hometown clock' },
          { src: '/case-studies/kinapp/screen-2147.webp', alt: 'Onboarding introduces reminders' },
          { src: '/case-studies/kinapp/screen-2148.webp', alt: 'Choose a home city or country' },
          { src: '/case-studies/kinapp/screen-2149.webp', alt: 'City picker with Amritsar selected' },
          { src: '/case-studies/kinapp/screen-2150.webp', alt: 'Amritsar hometown clock before sunrise' },
          { src: '/case-studies/kinapp/screen-2151.webp', alt: 'Create a new reminder' },
          { src: '/case-studies/kinapp/screen-2152.webp', alt: 'Schedule an urgent reminder in Amritsar time' },
          { src: '/case-studies/kinapp/screen-2153.webp', alt: 'Hometown clock with an upcoming reminder' },
          { src: '/case-studies/kinapp/screen-2154.webp', alt: 'Settings for hometown and language' },
          { src: '/case-studies/kinapp/screen-2155.webp', alt: 'Swipe to delete a reminder' },
          { src: '/case-studies/kinapp/screen-2156.webp', alt: 'An urgent KinApp alarm' },
          { src: '/case-studies/kinapp/screen-2157.webp', alt: 'A completed reminder' },
        ],
        'design-engineering': [
          { src: '/case-studies/kinapp/hometown-clock-widget.webp', alt: 'KinApp widget showing Amritsar and local time side by side' },
          { src: '/case-studies/kinapp/app-icon-quick-action.webp', alt: 'Add Reminder appears when you press and hold the KinApp icon' },
          { src: '/case-studies/kinapp/control-center.webp', alt: 'The plus button in Control Center starts a new KinApp reminder' },
          { src: '/case-studies/kinapp/lock-screen-alarm.webp', alt: 'An urgent KinApp reminder rings as an alarm on the Lock Screen' },
        ],
      },
    },
  },
]
