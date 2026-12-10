import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Button } from '@openai/apps-sdk-ui/components/Button'
import { TextLink } from '@openai/apps-sdk-ui/components/TextLink'
import { projects } from './projects'
import './App.css'

type Point = { x: number; y: number }
const SECTION_BALLS = {
  about: 'About me',
  projects: 'Projects',
} as const

const SECTION_PATHS = { about: '/about/', projects: '/' } as const

type SectionBallKind = keyof typeof SECTION_BALLS
type BallKind = 'github' | 'story' | 'x' | 'email' | SectionBallKind

type Ball = Point & {
  vx: number
  vy: number
  radius: number
  mass: number
  rotationX: number
  rotationY: number
  kind: BallKind
}

type Palette = {
  name: string
  background: string
  foreground: string
}

type AudioControls = {
  start: () => void
  stop: () => void
}

const BALL_LINKS: Partial<Record<BallKind, string>> = {
  github: 'https://github.com/amarmanhala',
  x: 'https://x.com/amarsinghca?s=11',
  email: 'mailto:amar.manhala@gmail.com',
}

const BALL_LABELS: Partial<Record<BallKind, string>> = {
  github: 'GitHub',
  x: 'X',
  email: 'Email',
}

const BLUE_HOUR: Palette = { name: 'Blue Hour', background: '#a9bff3', foreground: '#111515' }

const PALETTES: Palette[] = [
  { name: 'Tangerine Dream', background: '#f3f3f2', foreground: '#df4500' },
  { name: 'Canopy Glow', background: '#00452f', foreground: '#ffe85a' },
  { name: 'Midnight Voltage', background: '#111515', foreground: '#ffe85a' },
  { name: 'Solar Flare', background: '#df4500', foreground: '#f6f5f3' },
]

const STORY_LINES = Array.from(
  { length: 11 },
  () => 'Amarpreet Engineer Designer',
)
const STORY_BAND_OFFSETS = STORY_LINES.map(() => Math.random() * Math.PI * 2)
const GITHUB_ICON_PATH = 'M9.356 1.85C5.05 1.85 1.57 5.356 1.57 9.694a7.84 7.84 0 0 0 5.324 7.44c.387.079.528-.168.528-.376 0-.182-.013-.805-.013-1.454-2.165.467-2.616-.935-2.616-.935-.349-.91-.864-1.143-.864-1.143-.71-.48.051-.48.051-.48.787.051 1.2.805 1.2.805.695 1.194 1.817.857 2.268.649.064-.507.27-.857.49-1.052-1.728-.182-3.545-.857-3.545-3.87 0-.857.31-1.558.8-2.104-.078-.195-.349-1 .077-2.078 0 0 .657-.208 2.14.805a7.5 7.5 0 0 1 1.946-.26c.657 0 1.328.092 1.946.26 1.483-1.013 2.14-.805 2.14-.805.426 1.078.155 1.883.078 2.078.502.546.799 1.247.799 2.104 0 3.013-1.818 3.675-3.558 3.87.284.247.528.714.528 1.454 0 1.052-.012 1.896-.012 2.156 0 .208.142.455.528.377a7.84 7.84 0 0 0 5.324-7.441c.013-4.338-3.48-7.844-7.773-7.844'
const GITHUB_ICON_POSITIONS = [
  { latitude: -0.38, longitude: 0 },
  { latitude: -0.38, longitude: Math.PI / 2 },
  { latitude: -0.38, longitude: Math.PI },
  { latitude: -0.38, longitude: -Math.PI / 2 },
  { latitude: 0.38, longitude: Math.PI / 4 },
  { latitude: 0.38, longitude: Math.PI * 0.75 },
  { latitude: 0.38, longitude: -Math.PI * 0.75 },
  { latitude: 0.38, longitude: -Math.PI / 4 },
]
const isSocialGlobe = (kind: BallKind) =>
  kind === 'github' || kind === 'x' || kind === 'email'
const isSectionBall = (kind: BallKind): kind is SectionBallKind =>
  kind === 'about' || kind === 'projects'

const SOCIAL_BALL_SIZE_SCALE = 0.6
const STORY_BALL_SIZE_SCALE = 0.675
const SHOW_MAIN_BALL = false

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))

const colorToRgb = (color: string) => {
  if (color.startsWith('#')) {
    const value = Number.parseInt(color.slice(1), 16)
    return {
      r: (value >> 16) & 255,
      g: (value >> 8) & 255,
      b: value & 255,
    }
  }
  const channels = color.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0]
  return { r: channels[0] ?? 0, g: channels[1] ?? 0, b: channels[2] ?? 0 }
}

const mixColor = (from: string, to: string, amount: number) => {
  const a = colorToRgb(from)
  const b = colorToRgb(to)
  const mix = (start: number, end: number) => Math.round(start + (end - start) * amount)
  return `rgb(${mix(a.r, b.r)}, ${mix(a.g, b.g)}, ${mix(a.b, b.b)})`
}

const syncBrowserTheme = (background: string) => {
  const currentThemeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  const nextThemeColor = document.createElement('meta')

  nextThemeColor.name = 'theme-color'
  nextThemeColor.content = background

  if (currentThemeColor) {
    currentThemeColor.replaceWith(nextThemeColor)
  } else {
    document.head.append(nextThemeColor)
  }

  document.documentElement.style.backgroundColor = background
  document.body.style.backgroundColor = background
}

const createSilentAudioUrl = () => {
  const sampleRate = 8000
  const sampleCount = sampleRate / 4
  const dataLength = sampleCount * 2
  const wav = new ArrayBuffer(44 + dataLength)
  const view = new DataView(wav)
  const writeText = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index += 1) {
      view.setUint8(offset + index, value.charCodeAt(index))
    }
  }

  writeText(0, 'RIFF')
  view.setUint32(4, 36 + dataLength, true)
  writeText(8, 'WAVE')
  writeText(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeText(36, 'data')
  view.setUint32(40, dataLength, true)

  return URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))
}

function App() {
  const { pathname, key } = useLocation()
  const navigate = useNavigate()
  const navigateRef = useRef(navigate)
  const showingAbout = pathname === '/about' || pathname === '/about/'
  const activePanel: SectionBallKind = showingAbout ? 'about' : 'projects'
  const shellRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const themeMenuRef = useRef<HTMLDivElement>(null)
  const themeToggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const focusPanelOnChangeRef = useRef(false)
  const audioControlsRef = useRef<AudioControls | null>(null)
  const soundEnabledRef = useRef(true)
  const paletteRef = useRef(PALETTES[0])
  const activePanelRef = useRef(activePanel)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [selectedPalette, setSelectedPalette] = useState(PALETTES[0])
  const [themeMenu, setThemeMenu] = useState<'closed' | 'hover' | 'open'>('closed')
  const themeMenuVisible = themeMenu !== 'closed'

  useEffect(() => { navigateRef.current = navigate }, [navigate])

  useEffect(() => {
    const shell = shellRef.current
    if (!shell) return

    const syncSelection = () => {
      const selection = document.getSelection()
      const hasSelection = Boolean(selection && !selection.isCollapsed &&
        (shell.contains(selection.anchorNode) || shell.contains(selection.focusNode)))
      shell.toggleAttribute('data-selecting', hasSelection)
    }

    const clearSelectionOnOutsidePress = (event: PointerEvent) => {
      if (event.button !== 0 || !shell.hasAttribute('data-selecting')) return
      if (event.target instanceof Element &&
        event.target.closest('.site-intro h1, .site-intro p, .work-heading, .about-copy, .project-phone-label')) return
      document.getSelection()?.removeAllRanges()
    }

    document.addEventListener('selectionchange', syncSelection)
    document.addEventListener('pointerdown', clearSelectionOnOutsidePress, true)
    syncSelection()
    return () => {
      document.removeEventListener('selectionchange', syncSelection)
      document.removeEventListener('pointerdown', clearSelectionOnOutsidePress, true)
    }
  }, [])

  useEffect(() => {
    activePanelRef.current = activePanel
    if (focusPanelOnChangeRef.current) {
      focusPanelOnChangeRef.current = false
      panelRef.current?.focus({ preventScroll: true })
    }
  }, [activePanel])

  const selectPanelFromLink = (event: React.MouseEvent<HTMLAnchorElement>, panel: SectionBallKind) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    if (panel === activePanel) {
      event.preventDefault()
      panelRef.current?.focus({ preventScroll: true })
      return
    }
    focusPanelOnChangeRef.current = true
  }

  useEffect(() => {
    if (!themeMenuVisible) return

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !themeMenuRef.current?.contains(event.target)) {
        setThemeMenu('closed')
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (themeMenuRef.current?.contains(document.activeElement)) themeToggleRef.current?.focus()
      setThemeMenu('closed')
    }

    document.addEventListener('pointerdown', closeOnOutsidePress)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [themeMenuVisible])

  const selectPalette = (palette: Palette) => {
    paletteRef.current = palette
    setSelectedPalette(palette)
  }

  useEffect(() => {
    syncBrowserTheme(selectedPalette.background)
  }, [selectedPalette])

  useEffect(() => () => syncBrowserTheme(PALETTES[0].background), [])

  const toggleSound = () => {
    const enabled = !soundEnabledRef.current
    soundEnabledRef.current = enabled
    setSoundEnabled(enabled)
    if (enabled) {
      audioControlsRef.current?.start()
    } else {
      audioControlsRef.current?.stop()
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) return
    const githubIcon = new Path2D(GITHUB_ICON_PATH)

    let frame = 0
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let lastTime = performance.now()
    let audioContext: AudioContext | null = null
    let audioResumePending = false
    let clickSoundPending = false
    let unlockSource: AudioBufferSourceNode | null = null
    let impactCompressor: DynamicsCompressorNode | null = null
    let mediaUnlock: HTMLAudioElement | null = null
    let mediaUnlockUrl: string | null = null
    let mediaPlayPending = false
    let balls: Ball[] = []
    let draggedBall: Ball | null = null
    let pointer: Point = { x: 0, y: 0 }
    let pointerIsInside = false
    let pointerOffset: Point = { x: 0, y: 0 }
    let pointerDownAt = 0
    let pointerDownPoint: Point = { x: 0, y: 0 }
    let pointerHistory: Array<Point & { time: number }> = []
    let lastSoundAt = 0
    let initialized = false
    let tooltipBall: Ball | null = null
    let tooltipOpacity = 0
    let deformations = new Map<Ball, { amount: number; angle: number }>()
    let activeBallContacts = new Set<string>()
    const lastBallImpactAt = new Map<string, number>()
    const clickBounces = new Map<Ball, number>()
    const ballShading = new Map<Ball, {
      color: string
      surface: CanvasGradient
      edge: CanvasGradient
      shine: CanvasGradient
    }>()

    const createBalls = () => {
      const small = clamp(Math.min(width * 0.085, height * 0.13), 62, 142) * SOCIAL_BALL_SIZE_SCALE
      const large = clamp(Math.min(width * 0.15, height * 0.23), 120, 238) * STORY_BALL_SIZE_SCALE
      const gap = 8
      const inset = clamp(width * 0.025, 12, 32)
      const floor = height - (width <= 720 ? inset : 44)
      const emailX = width - inset - small
      const fitsInRow = 2 * large + 6 * small + 3 * gap + 2 * inset <= width
      const storyX = emailX - large - small - (fitsInRow ? 4 * small + 3 * gap : gap)
      const sectionRadius = large * 0.58
      const sectionX = width - inset - sectionRadius
      const sectionCenterY = Math.min(height / 2, floor - 2 * sectionRadius - gap)

      balls = [
        {
          kind: 'github',
          x: fitsInRow ? storyX + large + small + gap : storyX,
          y: floor - small - (fitsInRow ? 0 : 2 * large + gap),
          vx: 0, vy: 0,
          radius: small, mass: small * small, rotationX: -0.18, rotationY: 0,
        },
        ...(SHOW_MAIN_BALL ? [{
          kind: 'story' as const, x: storyX, y: floor - large, vx: 0, vy: 0,
          radius: large, mass: large * large * 1.18, rotationX: -0.12, rotationY: 0.2,
        }] : []),
        {
          kind: 'x',
          x: fitsInRow ? emailX - 2 * small - gap : emailX,
          y: floor - small - (fitsInRow ? 0 : 2 * small + gap),
          vx: 0, vy: 0,
          radius: small, mass: small * small, rotationX: 0, rotationY: 0,
        },
        {
          kind: 'email', x: emailX, y: floor - small, vx: 0, vy: 0,
          radius: small, mass: small * small, rotationX: 0, rotationY: 0,
        },
        ...(['projects', 'about'] as const).map((kind, index) => ({
          kind,
          x: sectionX,
          y: sectionCenterY + (index === 0 ? -1 : 1) * (sectionRadius + gap / 2),
          vx: 0, vy: 0,
          radius: sectionRadius, mass: sectionRadius * sectionRadius,
          rotationX: 0, rotationY: 0,
        })),
      ]
      deformations = new Map(
        balls.map((ball) => [ball, { amount: 0, angle: 0 }]),
      )
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (!initialized) {
        createBalls()
        initialized = true
      } else {
        balls.forEach((ball) => {
          ball.x = clamp(ball.x, ball.radius, width - ball.radius)
          ball.y = clamp(ball.y, ball.radius, height - ball.radius)
        })
      }
    }

    const ensureAudio = (playClick = false) => {
      if (!soundEnabledRef.current) return

      if (!audioContext) {
        const AudioContextConstructor = window.AudioContext ||
          (window as typeof window & {
            webkitAudioContext?: typeof AudioContext
          }).webkitAudioContext
        if (!AudioContextConstructor) return
        audioContext = new AudioContextConstructor()
      }

      const contextToResume = audioContext
      if (contextToResume.state === 'closed') return

      if (!mediaUnlock) {
        mediaUnlockUrl = createSilentAudioUrl()
        mediaUnlock = new Audio(mediaUnlockUrl)
        mediaUnlock.loop = true
        mediaUnlock.preload = 'auto'
        mediaUnlock.setAttribute('playsinline', '')
      }
      if (mediaUnlock.paused && !mediaPlayPending) {
        mediaPlayPending = true
        void mediaUnlock.play().catch(() => undefined).finally(() => {
          mediaPlayPending = false
        })
      }

      if (contextToResume.state === 'running') {
        if (playClick) playImpact(140)
        return
      }

      clickSoundPending ||= playClick
      if (audioResumePending) return
      audioResumePending = true

      // iOS Safari will often create a suspended context until audio is
      // started inside the same user gesture. A silent source unlocks the
      // output route without adding an audible click.
      if (!unlockSource) {
        const source = contextToResume.createBufferSource()
        unlockSource = source
        source.buffer = contextToResume.createBuffer(1, 1, contextToResume.sampleRate)
        source.connect(contextToResume.destination)
        source.onended = () => {
          source.disconnect()
          unlockSource = null
        }
        source.start(0)
      }

      void contextToResume.resume()
        .then(() => {
          if (audioContext !== contextToResume) return
          if (!soundEnabledRef.current) return contextToResume.suspend()
          if (clickSoundPending) playImpact(140)
        })
        .catch(() => undefined)
        .finally(() => {
          audioResumePending = false
          clickSoundPending = false
        })
    }

    const playImpact = (strength: number) => {
      const audio = audioContext
      if (!soundEnabledRef.current || !audio || audio.state !== 'running') return
      const now = audio.currentTime
      const volume = clamp(strength / 1800, 0.018, 0.12)
      const hardness = 0.98 + Math.random() * 0.04
      if (!impactCompressor) {
        impactCompressor = audio.createDynamicsCompressor()
        impactCompressor.threshold.value = -18
        impactCompressor.knee.value = 7
        impactCompressor.ratio.value = 5
        impactCompressor.attack.value = 0.001
        impactCompressor.release.value = 0.05
        impactCompressor.connect(audio.destination)
      }
      const output = impactCompressor

      // A round, two-ball "clack": less attack and less high-frequency energy
      // than the sharp crack produced by a cue tip striking the cue ball.
      const resonances = [
        { frequency: 480, level: 0.56, decay: 0.052, wave: 'triangle' as OscillatorType },
        { frequency: 910, level: 0.32, decay: 0.034, wave: 'sine' as OscillatorType },
        { frequency: 1580, level: 0.12, decay: 0.018, wave: 'sine' as OscillatorType },
      ]
      resonances.forEach(({ frequency, level, decay, wave }) => {
        const oscillator = audio.createOscillator()
        const gain = audio.createGain()
        oscillator.type = wave
        oscillator.frequency.setValueAtTime(frequency * hardness, now)
        oscillator.frequency.exponentialRampToValueAtTime(
          frequency * hardness * 0.965,
          now + decay,
        )
        gain.gain.setValueAtTime(0.0001, now)
        gain.gain.exponentialRampToValueAtTime(volume * level, now + 0.0024)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay)
        oscillator.connect(gain).connect(output)
        oscillator.onended = () => {
          oscillator.disconnect()
          gain.disconnect()
        }
        oscillator.start(now)
        oscillator.stop(now + decay + 0.008)
      })
    }

    const stopAudio = () => {
      clickSoundPending = false
      if (mediaUnlock) mediaUnlock.pause()
      if (audioContext?.state === 'running') void audioContext.suspend().catch(() => undefined)
    }

    audioControlsRef.current = { start: ensureAudio, stop: stopAudio }

    const playCollisionSound = (strength: number) => {
      const now = performance.now()
      if (now - lastSoundAt > 55) {
        lastSoundAt = now
        playImpact(strength)
      }
    }

    const getBallShading = (ball: Ball, color: string) => {
      const cached = ballShading.get(ball)
      if (cached?.color === color) return cached

      const { radius } = ball
      const isStoryBall = ball.kind === 'story'
      const surface = context.createRadialGradient(
        -radius * 0.38, -radius * 0.46, radius * 0.035,
        radius * 0.08, radius * 0.08, radius * 1.08,
      )
      surface.addColorStop(0, mixColor(color, '#ffffff', isStoryBall ? 0.018 : 0.055))
      surface.addColorStop(0.42, color)
      surface.addColorStop(0.78, mixColor(color, '#000000', isStoryBall ? 0.011 : 0.025))
      surface.addColorStop(1, mixColor(color, '#000000', isStoryBall ? 0.028 : 0.075))

      const edge = cached?.edge ?? context.createRadialGradient(0, 0, radius * 0.5, 0, 0, radius)
      const shine = cached?.shine ?? context.createRadialGradient(
        -radius * 0.42, -radius * 0.5, 0, -radius * 0.4, -radius * 0.48, radius * 0.55,
      )
      if (!cached) {
        edge.addColorStop(0, 'rgba(0,0,0,0)')
        edge.addColorStop(0.76, 'rgba(0,0,0,0.015)')
        edge.addColorStop(1, `rgba(0,0,0,${isStoryBall ? 0.025 : 0.095})`)
        shine.addColorStop(0, `rgba(255,255,255,${isStoryBall ? 0.025 : 0.07})`)
        shine.addColorStop(1, 'rgba(255,255,255,0)')
      }

      const shading = { color, surface, edge, shine }
      ballShading.set(ball, shading)
      return shading
    }

    const drawSphere = (
      ball: Ball,
      foreground: string,
      background: string,
      now: number,
    ) => {
      const { x, y, radius } = ball
      const deformation = deformations.get(ball) ?? { amount: 0, angle: 0 }
      const clickStartedAt = clickBounces.get(ball)
      let depthScale = 1
      if (clickStartedAt !== undefined) {
        const elapsed = (now - clickStartedAt) / 1000
        if (elapsed > 1.25) {
          clickBounces.delete(ball)
        } else {
          depthScale += Math.sin(elapsed * 20) * Math.exp(-elapsed * 4.4) * 0.11
        }
      }
      context.save()
      context.translate(x, y)
      context.rotate(deformation.angle)
      context.scale(
        1 - deformation.amount,
        1 + deformation.amount * 0.62,
      )
      context.rotate(-deformation.angle)
      context.scale(depthScale, depthScale)
      context.beginPath()
      context.arc(0, 0, radius, 0, Math.PI * 2)
      context.clip()

      const section = isSectionBall(ball.kind) ? SECTION_BALLS[ball.kind] : undefined
      const isStoryBall = ball.kind === 'story'
      const isSelected = ball.kind === activePanelRef.current
      const baseColor = isSelected ? BLUE_HOUR.foreground : isStoryBall ? background : foreground
      const shading = getBallShading(ball, baseColor)
      context.fillStyle = shading.surface
      context.fillRect(-radius, -radius, radius * 2, radius * 2)
      context.fillStyle = isStoryBall ? foreground : background
      context.textAlign = 'center'
      context.textBaseline = 'middle'

      const drawSocialGlobeIcons = (drawIcon: () => void) => {
        const cosY = Math.cos(ball.rotationY)
        const sinY = Math.sin(ball.rotationY)
        const cosX = Math.cos(ball.rotationX)
        const sinX = Math.sin(ball.rotationX)
        const iconScale = radius * 0.86 / 19

        GITHUB_ICON_POSITIONS.forEach(({ latitude, longitude }) => {
          const latitudeCurve = Math.cos(latitude)
          const sinLatitude = Math.sin(latitude)
          const sinLongitude = Math.sin(longitude)
          const cosLongitude = Math.cos(longitude)

          const localX = latitudeCurve * sinLongitude
          const localY = sinLatitude
          const localZ = latitudeCurve * cosLongitude
          const xAfterY = localX * cosY + localZ * sinY
          const zAfterY = -localX * sinY + localZ * cosY
          const yAfterX = localY * cosX - zAfterY * sinX
          const zAfterX = localY * sinX + zAfterY * cosX
          if (zAfterX <= 0.025) return

          const eastX = cosLongitude
          const eastY = 0
          const eastZ = -sinLongitude
          const eastXAfterY = eastX * cosY + eastZ * sinY
          const eastZAfterY = -eastX * sinY + eastZ * cosY
          const eastYAfterX = eastY * cosX - eastZAfterY * sinX

          const northX = -sinLatitude * sinLongitude
          const northY = latitudeCurve
          const northZ = -sinLatitude * cosLongitude
          const northXAfterY = northX * cosY + northZ * sinY
          const northZAfterY = -northX * sinY + northZ * cosY
          const northYAfterX = northY * cosX - northZAfterY * sinX

          context.save()
          context.translate(xAfterY * radius, yAfterX * radius)
          context.transform(
            eastXAfterY * iconScale,
            eastYAfterX * iconScale,
            northXAfterY * iconScale,
            northYAfterX * iconScale,
            0,
            0,
          )
          context.translate(-9.5, -9.5)
          context.globalAlpha = 1
          drawIcon()
          context.restore()
        })
      }

      if (ball.kind === 'github') {
        drawSocialGlobeIcons(() => {
          context.fillStyle = background
          context.fill(githubIcon, 'evenodd')
        })
        context.globalAlpha = 1
      } else if (ball.kind === 'x') {
        drawSocialGlobeIcons(() => {
          context.fillStyle = background
          context.font = '300 17px Inter, sans-serif'
          context.fillText('𝕏', 9.5, 9.8)
        })
        context.globalAlpha = 1
      } else if (ball.kind === 'email') {
        drawSocialGlobeIcons(() => {
          context.strokeStyle = background
          context.lineWidth = 1.7
          context.lineCap = 'round'
          context.lineJoin = 'round'
          context.beginPath()
          context.roundRect(2.2, 4.2, 14.6, 10.6, 1.8)
          context.moveTo(3.3, 5.2)
          context.lineTo(9.5, 10.1)
          context.lineTo(15.7, 5.2)
          context.stroke()
        })
        context.globalAlpha = 1
      } else if (section) {
        if (isSelected) context.fillStyle = BLUE_HOUR.background
        context.font = `700 ${radius * 0.3}px Inter, sans-serif`
        context.fillText(section, 0, 0, radius * 1.75)
      } else {
        context.fillStyle = foreground
        STORY_LINES.forEach((line, index) => {
          const latitudeStep = Math.PI / (STORY_LINES.length + 1.4)
          const latitude = (index - (STORY_LINES.length - 1) / 2) * latitudeStep
          const latitudeCurve = Math.cos(latitude)
          const ringRadius = latitudeCurve * radius
          const fontSize = radius * (0.12 + latitudeCurve * 0.12)
          context.font = `700 ${fontSize}px Inter, sans-serif`
          const letterSpacing = fontSize * 0.07
          const separator = '  '
          const source = `${line}${separator}`
          const sourceWidth = [...source].reduce(
            (width, character) => width + context.measureText(character).width + letterSpacing,
            0,
          )
          const circumference = Math.PI * 2 * Math.max(ringRadius, 1)
          const repeatCount = Math.max(2, Math.ceil(circumference / Math.max(sourceWidth, 1)) + 1)
          const characters = [...source.repeat(repeatCount)]
          const widths = characters.map(
            (character) => context.measureText(character).width + letterSpacing,
          )
          let cursor = 0

          characters.forEach((character, characterIndex) => {
            const characterWidth = widths[characterIndex]
            const distanceAlongRing = cursor + characterWidth * 0.5
            cursor += characterWidth
            if (distanceAlongRing > circumference) return
            const baseLongitude =
              (distanceAlongRing / Math.max(circumference, 1)) * Math.PI * 2 - Math.PI
            const bandOffset = STORY_BAND_OFFSETS[index]
            const longitude = Math.atan2(
              Math.sin(baseLongitude + bandOffset),
              Math.cos(baseLongitude + bandOffset),
            )

            const localX = latitudeCurve * Math.sin(longitude)
            const localY = Math.sin(latitude)
            const localZ = latitudeCurve * Math.cos(longitude)
            const tangentX = latitudeCurve * Math.cos(longitude)
            const tangentY = 0
            const tangentZ = -latitudeCurve * Math.sin(longitude)

            const cosY = Math.cos(ball.rotationY)
            const sinY = Math.sin(ball.rotationY)
            const xAfterY = localX * cosY + localZ * sinY
            const zAfterY = -localX * sinY + localZ * cosY
            const tangentXAfterY = tangentX * cosY + tangentZ * sinY
            const tangentZAfterY = -tangentX * sinY + tangentZ * cosY
            const cosX = Math.cos(ball.rotationX)
            const sinX = Math.sin(ball.rotationX)
            const yAfterX = localY * cosX - zAfterY * sinX
            const zAfterX = localY * sinX + zAfterY * cosX
            const tangentYAfterX = tangentY * cosX - tangentZAfterY * sinX

            if (zAfterX <= 0.025) return
            const surfaceDepth = Math.max(0.06, zAfterX)
            const tangentAngle = Math.atan2(tangentYAfterX, tangentXAfterY)
            context.save()
            context.translate(xAfterY * radius, yAfterX * radius)
            context.rotate(tangentAngle)
            context.scale(surfaceDepth ** 0.72, 0.9 + surfaceDepth * 0.1)
            context.globalAlpha = surfaceDepth ** 0.62
            context.fillText(character, 0, 0)
            context.restore()
          })
        })
        context.globalAlpha = 1
      }

      context.fillStyle = shading.edge
      context.fillRect(-radius, -radius, radius * 2, radius * 2)
      context.fillStyle = shading.shine
      context.fillRect(-radius, -radius, radius * 2, radius * 2)
      if (isSelected && ball.kind === 'projects' && background === BLUE_HOUR.foreground) {
        context.beginPath()
        context.arc(0, 0, radius - 0.75, 0, Math.PI * 2)
        context.lineWidth = 1.5
        context.strokeStyle = BLUE_HOUR.background
        context.stroke()
      }
      context.restore()
    }

    const drawTooltip = (
      ball: Ball,
      label: string,
      foreground: string,
      background: string,
      opacity: number,
    ) => {
      context.save()
      context.globalAlpha = opacity
      context.font = '600 12px Inter, sans-serif'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      const paddingX = 13
      const tooltipHeight = 30
      const tooltipWidth = context.measureText(label).width + paddingX * 2
      const tooltipX = clamp(
        ball.x,
        tooltipWidth * 0.5 + 10,
        width - tooltipWidth * 0.5 - 10,
      )
      const preferredY = ball.y - ball.radius - 18 - tooltipHeight * 0.5
      const tooltipY = preferredY < 12
        ? ball.y + ball.radius + 18 + tooltipHeight * 0.5
        : preferredY

      context.fillStyle = foreground
      context.beginPath()
      context.roundRect(
        tooltipX - tooltipWidth * 0.5,
        tooltipY - tooltipHeight * 0.5,
        tooltipWidth,
        tooltipHeight,
        tooltipHeight * 0.5,
      )
      context.fill()
      context.fillStyle = background
      context.fillText(label, tooltipX, tooltipY + 0.5)
      context.restore()
    }

    const getBallAtPointer = () => balls.findLast(
      (ball) => Math.hypot(pointer.x - ball.x, pointer.y - ball.y) <= ball.radius,
    ) ?? null

    const render = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.025)
      lastTime = now
      const { background, foreground } = paletteRef.current

      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.fillStyle = background
      context.fillRect(0, 0, width, height)

      const steps = 3
      const step = delta / steps
      const ambientTime = now / 1000
      const contactsThisFrame = new Set<string>()
      for (let simulationStep = 0; simulationStep < steps; simulationStep += 1) {
        balls.forEach((ball, ballIndex) => {
          const deformation = deformations.get(ball)
          if (deformation) {
            deformation.amount *= Math.pow(0.78, step * 60)
            if (deformation.amount < 0.002) deformation.amount = 0
          }
          if (isSocialGlobe(ball.kind)) ball.rotationY += step * 0.18
          if (ball === draggedBall) {
            const targetX = clamp(
              pointer.x - pointerOffset.x,
              ball.radius,
              width - ball.radius,
            )
            const targetY = clamp(
              pointer.y - pointerOffset.y,
              ball.radius,
              height - ball.radius,
            )
            const moveX = (targetX - ball.x) * 0.58
            const moveY = (targetY - ball.y) * 0.58
            ball.x += moveX
            ball.y += moveY
            ball.rotationY += moveX / Math.max(ball.radius, 1)
            ball.rotationX -= moveY / Math.max(ball.radius, 1)
            ball.vx = 0
            ball.vy = 0
            return
          }
          const speed = Math.hypot(ball.vx, ball.vy)
          const ambientInfluence = clamp(1 - speed / 140, 0, 1)
          const driftAcceleration = Math.sin(
            ambientTime * 0.55 + ballIndex * 1.7,
          ) * 22
          ball.vx += driftAcceleration * ambientInfluence * step
          ball.vy += 620 * step
          const moveX = ball.vx * step
          const moveY = ball.vy * step
          ball.x += moveX
          ball.y += moveY
          ball.rotationY += moveX / Math.max(ball.radius, 1)
          ball.rotationX -= moveY / Math.max(ball.radius, 1)
          ball.vx *= Math.pow(0.994, step * 60)
          ball.vy *= Math.pow(0.996, step * 60)

          let wallImpact = 0
          if (ball.x < ball.radius) {
            wallImpact = Math.abs(ball.vx)
            ball.x = ball.radius
            ball.vx = Math.abs(ball.vx) * 0.78
            const deformation = deformations.get(ball)
            if (deformation) {
              deformation.amount = Math.max(deformation.amount, clamp(0.035 + wallImpact / 5200, 0.035, 0.16))
              deformation.angle = 0
            }
          } else if (ball.x > width - ball.radius) {
            wallImpact = Math.abs(ball.vx)
            ball.x = width - ball.radius
            ball.vx = -Math.abs(ball.vx) * 0.78
            const deformation = deformations.get(ball)
            if (deformation) {
              deformation.amount = Math.max(deformation.amount, clamp(0.035 + wallImpact / 5200, 0.035, 0.16))
              deformation.angle = 0
            }
          }
          if (ball.y < ball.radius) {
            wallImpact = Math.max(wallImpact, Math.abs(ball.vy))
            ball.y = ball.radius
            ball.vy = Math.abs(ball.vy) * 0.76
            const deformation = deformations.get(ball)
            if (deformation) {
              deformation.amount = Math.max(deformation.amount, clamp(0.035 + wallImpact / 5200, 0.035, 0.16))
              deformation.angle = Math.PI / 2
            }
          } else if (ball.y > height - ball.radius) {
            wallImpact = Math.max(wallImpact, Math.abs(ball.vy))
            ball.y = height - ball.radius
            ball.vy = -Math.abs(ball.vy) * 0.64
            ball.vx *= 0.982
            if (Math.abs(ball.vy) < 18) ball.vy = 0
            const deformation = deformations.get(ball)
            if (deformation) {
              deformation.amount = Math.max(deformation.amount, clamp(0.028 + wallImpact / 5200, 0.028, 0.16))
              deformation.angle = Math.PI / 2
            }
          }
          if (wallImpact > 145) playCollisionSound(wallImpact)
        })

        for (let i = 0; i < balls.length; i += 1) {
          for (let j = i + 1; j < balls.length; j += 1) {
            const a = balls[i]
            const b = balls[j]
            const dx = b.x - a.x
            const dy = b.y - a.y
            const distance = Math.hypot(dx, dy) || 0.001
            const minimum = a.radius + b.radius
            if (distance >= minimum) continue
            const contactKey = `${i}:${j}`
            const isNewContact = !activeBallContacts.has(contactKey) &&
              !contactsThisFrame.has(contactKey)
            contactsThisFrame.add(contactKey)
            const nx = dx / distance
            const ny = dy / distance
            const overlap = minimum - distance
            const relativeVelocityX = b.vx - a.vx
            const relativeVelocityY = b.vy - a.vy
            const velocityAlongNormal = relativeVelocityX * nx + relativeVelocityY * ny
            const impactSpeed = Math.max(0, -velocityAlongNormal)
            const collisionBend = clamp(
              overlap / Math.min(a.radius, b.radius) * 0.12 + impactSpeed / 2600,
              0,
              0.15,
            )
            const collisionAngle = Math.atan2(ny, nx)
            const deformationA = deformations.get(a)
            const deformationB = deformations.get(b)
            if (deformationA && collisionBend > 0.008 && collisionBend > deformationA.amount) {
              deformationA.amount = collisionBend
              deformationA.angle = collisionAngle
            }
            if (deformationB && collisionBend > 0.008 && collisionBend > deformationB.amount) {
              deformationB.amount = collisionBend
              deformationB.angle = collisionAngle
            }
            const aMovable = a !== draggedBall
            const bMovable = b !== draggedBall
            const share = aMovable && bMovable ? 0.5 : 1
            if (aMovable) {
              a.x -= nx * overlap * share
              a.y -= ny * overlap * share
            }
            if (bMovable) {
              b.x += nx * overlap * share
              b.y += ny * overlap * share
            }

            if (velocityAlongNormal > 0) continue
            const restitution = impactSpeed < 110 ? 0.08 : 0.86
            const inverseMassA = a === draggedBall ? 0 : 1 / a.mass
            const inverseMassB = b === draggedBall ? 0 : 1 / b.mass
            const impulse =
              (-(1 + restitution) * velocityAlongNormal) /
              Math.max(inverseMassA + inverseMassB, 0.000001)
            const impulseX = impulse * nx
            const impulseY = impulse * ny
            if (aMovable) {
              a.vx -= impulseX * inverseMassA
              a.vy -= impulseY * inverseMassA
            }
            if (bMovable) {
              b.vx += impulseX * inverseMassB
              b.vy += impulseY * inverseMassB
            }
            const lastPairImpact = lastBallImpactAt.get(contactKey) ?? -Infinity
            if (isNewContact && impactSpeed >= 80 && now - lastPairImpact > 900) {
              lastBallImpactAt.set(contactKey, now)
              playCollisionSound(impactSpeed)
            }
          }
        }
      }
      activeBallContacts = contactsThisFrame

      const hoveredBall = pointerIsInside && !draggedBall ? getBallAtPointer() : null
      const hoveredLinkBall = hoveredBall && BALL_LABELS[hoveredBall.kind] ? hoveredBall : null
      canvas.classList.toggle('is-over-ball', Boolean(hoveredBall))

      if (hoveredLinkBall) {
        if (tooltipBall !== hoveredLinkBall) {
          tooltipBall = hoveredLinkBall
          tooltipOpacity = 0
        }
        tooltipOpacity = Math.min(1, tooltipOpacity + delta * 10)
      } else {
        tooltipOpacity = Math.max(0, tooltipOpacity - delta * 12)
        if (tooltipOpacity === 0) tooltipBall = null
      }

      balls.forEach((ball) => drawSphere(ball, foreground, background, now))
      if (tooltipBall && tooltipOpacity > 0) {
        const label = BALL_LABELS[tooltipBall.kind]
        if (label) drawTooltip(tooltipBall, label, foreground, background, tooltipOpacity)
      }
      frame = requestAnimationFrame(render)
    }

    const getPointer = (event: PointerEvent): Point => ({ x: event.clientX, y: event.clientY })

    const constrainBallToViewport = (ball: Ball) => {
      ball.x = clamp(ball.x, ball.radius, width - ball.radius)
      ball.y = clamp(ball.y, ball.radius, height - ball.radius)
    }

    const activateBall = (ball: Ball) => {
      if (isSectionBall(ball.kind)) {
        focusPanelOnChangeRef.current = false
        if (ball.kind !== activePanelRef.current) void navigateRef.current(SECTION_PATHS[ball.kind])
        return
      }
      const href = BALL_LINKS[ball.kind]
      if (!href) return
      const link = document.createElement('a')
      link.href = href
      link.target = href.startsWith('mailto:') ? '_self' : '_blank'
      link.rel = 'noopener noreferrer'
      link.click()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button === 0) ensureAudio()
      pointerIsInside = true
      pointer = getPointer(event)
      draggedBall = getBallAtPointer()
      if (!draggedBall) return
      pointerDownAt = performance.now()
      pointerDownPoint = { ...pointer }
      pointerOffset = { x: pointer.x - draggedBall.x, y: pointer.y - draggedBall.y }
      pointerHistory = [{ ...pointer, time: pointerDownAt }]
      canvas.setPointerCapture(event.pointerId)
      canvas.classList.add('is-dragging')
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerIsInside = true
      pointer = getPointer(event)
      if (!draggedBall) return
      const now = performance.now()
      pointerHistory.push({ ...pointer, time: now })
      pointerHistory = pointerHistory.filter((sample) => now - sample.time < 120)
    }

    const releasePointer = (event: PointerEvent) => {
      if (!draggedBall) return
      const now = performance.now()
      const releasedBall = draggedBall
      pointer = getPointer(event)
      constrainBallToViewport(releasedBall)
      const pointerTravel = Math.hypot(
        pointer.x - pointerDownPoint.x,
        pointer.y - pointerDownPoint.y,
      )
      const isClick = event.type === 'pointerup' && pointerTravel < 8 && now - pointerDownAt < 420
      if (isClick) {
        clickBounces.set(releasedBall, now)
        releasedBall.vx *= 0.35
        releasedBall.vy = Math.min(releasedBall.vy, 0) - Math.min(145, releasedBall.radius * 1.05)
        ensureAudio(true)
        activateBall(releasedBall)
      } else {
        if (event.type === 'pointerup') ensureAudio()
        const velocitySamples = [
          ...pointerHistory.filter((sample) => now - sample.time <= 110),
          { ...pointer, time: now },
        ]
        const firstSample = velocitySamples[0]
        const lastSample = velocitySamples[velocitySamples.length - 1]
        const sampleDuration = Math.max((lastSample.time - firstSample.time) / 1000, 0.016)
        const rawVelocityX = (lastSample.x - firstSample.x) / sampleDuration
        const rawVelocityY = (lastSample.y - firstSample.y) / sampleDuration
        const rawSpeed = Math.hypot(rawVelocityX, rawVelocityY)
        const maximumThrowSpeed = 1700
        const velocityScale = rawSpeed > maximumThrowSpeed ? maximumThrowSpeed / rawSpeed : 1
        releasedBall.vx = rawSpeed < 24 ? 0 : rawVelocityX * velocityScale * 0.94
        releasedBall.vy = rawSpeed < 24 ? 0 : rawVelocityY * velocityScale * 0.94
      }
      draggedBall = null
      pointerHistory = []
      canvas.classList.remove('is-dragging')
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId)
    }

    const cancelDrag = () => {
      if (!draggedBall) return
      constrainBallToViewport(draggedBall)
      draggedBall.vx = 0
      draggedBall.vy = 0
      draggedBall = null
      pointerHistory = []
      canvas.classList.remove('is-dragging')
    }

    const onVisibilityChange = () => {
      if (document.hidden) cancelDrag()
    }

    resize()
    window.addEventListener('resize', resize)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', releasePointer)
    canvas.addEventListener('pointercancel', releasePointer)
    canvas.addEventListener('lostpointercapture', cancelDrag)
    window.addEventListener('pointerup', releasePointer)
    window.addEventListener('pointercancel', releasePointer)
    window.addEventListener('blur', cancelDrag)
    document.addEventListener('visibilitychange', onVisibilityChange)
    const onPointerEnter = (event: PointerEvent) => {
      pointerIsInside = true
      pointer = getPointer(event)
    }
    const onPointerLeave = () => {
      pointerIsInside = false
      canvas.classList.remove('is-over-ball')
    }
    canvas.addEventListener('pointerenter', onPointerEnter)
    canvas.addEventListener('pointerleave', onPointerLeave)
    const onAudioGesture = () => ensureAudio()
    canvas.addEventListener('click', onAudioGesture)
    frame = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', releasePointer)
      canvas.removeEventListener('pointercancel', releasePointer)
      canvas.removeEventListener('lostpointercapture', cancelDrag)
      window.removeEventListener('pointerup', releasePointer)
      window.removeEventListener('pointercancel', releasePointer)
      window.removeEventListener('blur', cancelDrag)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      canvas.removeEventListener('pointerenter', onPointerEnter)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('click', onAudioGesture)
      audioControlsRef.current = null
      if (mediaUnlock) {
        mediaUnlock.pause()
        mediaUnlock.removeAttribute('src')
        mediaUnlock.load()
      }
      if (mediaUnlockUrl) URL.revokeObjectURL(mediaUnlockUrl)
      if (unlockSource) {
        unlockSource.onended = null
        unlockSource.disconnect()
      }
      impactCompressor?.disconnect()
      const closingContext = audioContext
      audioContext = null
      if (closingContext) void closingContext.close().catch(() => undefined)
    }
  }, [])

  return (
    <main
      className={showingAbout ? 'portfolio-shell portfolio-shell--about' : 'portfolio-shell'}
      data-theme={selectedPalette.name}
      ref={shellRef}
      style={{
        '--selection-background': selectedPalette.foreground,
      } as CSSProperties}
    >
      <canvas
        ref={canvasRef}
        className="physics-stage"
        aria-label="Interactive portfolio playground. Tap About me or Projects to switch sections, or drag and throw any ball."
      >
        <Link to={SECTION_PATHS.projects} aria-current={!showingAbout ? 'page' : undefined} onClick={(event) => selectPanelFromLink(event, 'projects')}>{SECTION_BALLS.projects}</Link>
        <Link to={SECTION_PATHS.about} aria-current={showingAbout ? 'page' : undefined} onClick={(event) => selectPanelFromLink(event, 'about')}>{SECTION_BALLS.about}</Link>
      </canvas>
      <header className="site-header">
        <div className="site-intro">
          <h1>Hi, I’m Amar <span className="name-pronunciation">(uh-MAR)</span></h1>
          <p>Frontend, Design &amp; Forward Deployed Engineer</p>
        </div>
        <div className="site-controls">
          <TextLink as={Link} className="site-things-link" to="/things/" underline={false}>Things</TextLink>
          <Button color="secondary" variant="ghost" uniform
            type="button"
            className="sound-toggle"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          >
            {soundEnabled ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                <path d="m22 9-6 6" />
                <path d="m16 9 6 6" />
              </svg>
            )}
          </Button>
          <div
            className="theme-menu"
            ref={themeMenuRef}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') {
                setThemeMenu((current) => current === 'closed' ? 'hover' : current)
              }
            }}
            onPointerLeave={(event) => {
              if (!event.currentTarget.contains(document.activeElement)) {
                setThemeMenu((current) => current === 'hover' ? 'closed' : current)
              }
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setThemeMenu('closed')
            }}
          >
            <Button color="secondary" variant="ghost"
              ref={themeToggleRef}
              className="theme-toggle"
              type="button"
              aria-expanded={themeMenuVisible}
              aria-controls="theme-picker"
              onClick={() => setThemeMenu((current) => current === 'open' ? 'closed' : 'open')}
            >
              Themes
            </Button>
            <div id="theme-picker" className="theme-picker" role="group" aria-label="Color theme" inert={!themeMenuVisible}>
              {PALETTES.map((palette, index) => (
                <Button color="secondary" variant="ghost" uniform
                  key={palette.name}
                  type="button"
                  className="theme-button"
                  style={{ '--swatch-index': index } as CSSProperties}
                  aria-label={palette.name}
                  aria-pressed={palette === selectedPalette}
                  onClick={() => selectPalette(palette)}
                >
                  <span
                    className="theme-swatch"
                    aria-hidden="true"
                    style={{ background: `linear-gradient(135deg, ${palette.foreground} 50%, ${palette.background} 50%)` }}
                  />
                  <span className="theme-name" aria-hidden="true">{palette.name}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </header>
      <section
        className={`selected-work${showingAbout ? ' selected-work--about' : ''}`}
        aria-label={showingAbout ? SECTION_BALLS.about : SECTION_BALLS.projects}
        data-active-panel={key === 'default' ? undefined : activePanel}
        ref={panelRef}
        tabIndex={-1}
      >
        {showingAbout && <h2 className="work-heading">About me</h2>}
        {showingAbout ? (
          <div className="about-copy">
            <p>I’m Amarpreet Singh, a frontend engineer and designer based in Toronto, Ontario, Canada. I currently work at Fintelics. My work spans design engineering, building design systems and web apps, and integrating AI into development workflows. I also review code and mentor other developers.</p>
            <p>I like building tools around how people actually work. I’m especially interested in the space between figuring out what someone needs and making an interface that feels natural to use.</p>
            <p>Outside of work, I build side projects and experiment with different AI tools. I’m figuring out which parts of frontend development I can automate and how AI can make interfaces easier to use. I’m also moving toward a forward-deployed engineering role, where I can work directly with customers and build around the problems they face.</p>
          </div>
        ) : <div className="project-list">
          {projects.map((project) => (
            <Link
              key={project.path}
              className="project-phone-link"
              to={project.path}
            >
              <div className="project-phone" aria-hidden="true">
                <div className="project-phone-display">
                  <div
                    className="project-phone-wallpaper"
                    style={{ '--project-screen': `url("${project.screen.src}")` } as CSSProperties}
                  >
                    <img {...project.screen} alt="" fetchPriority="high" />
                  </div>
                  <span className="project-phone-island" />
                </div>
              </div>
              <span className="project-phone-label">{project.name} - {project.platform}</span>
            </Link>
          ))}
        </div>}
      </section>
    </main>
  )
}

export default App
