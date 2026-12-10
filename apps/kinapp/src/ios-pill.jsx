import React from 'react'
import { createRoot } from 'react-dom/client'
import { ButtonLink } from '@openai/apps-sdk-ui/components/Button'

const caption = document.getElementById('kinapp-ios-pill')
const destination = caption.querySelector('a').href

createRoot(caption).render(
  <ButtonLink href={destination} color="primary" size="2xl" className="ios-pill">
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M17.1 12.3c0-2 1.1-3.4 2.8-4.4-1-1.5-2.6-2.3-4.4-2.4-1.8-.2-3.3 1-4.2 1-1 0-2.4-1-3.9-1-2 0-3.9 1.2-4.9 3-2.1 3.7-.6 9.1 1.5 12.1 1 1.5 2.1 3 3.6 2.9 1.4-.1 2-.9 3.8-.9s2.3.9 3.9.9 2.6-1.5 3.6-2.9a12 12 0 0 0 1.7-3.4c-2-.8-3.5-2.7-3.5-4.9ZM14.3 3.8c.8-1 1.4-2.3 1.3-3.6-1.2.1-2.6.8-3.5 1.8-.7.8-1.4 2.2-1.3 3.5 1.3.1 2.6-.7 3.5-1.7Z" />
    </svg>
    iOS
  </ButtonLink>,
)
