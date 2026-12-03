import { useEffect, useState, type CSSProperties } from 'react'
import { Home, MessageCircle, Palette, PlaySquare, Sparkles } from 'lucide-react'
import ChatScreen from './components/ChatScreen'
import FeedScreen from './components/FeedScreen'
import VideosScreen from './components/VideosScreen'
import { AppProvider, useApp } from './context/AppContext'

type Tab = 'feed' | 'chats' | 'videos'
type UiTheme = 'instagram' | 'whatsapp' | 'youtube'
type NeonPalette = { backgroundColor: string; textColor: string }

const uiThemes: UiTheme[] = ['instagram', 'whatsapp', 'youtube']
const UI_THEME_KEY = 'socially-ui-theme'
const NEON_PALETTE_KEY = 'socially-neon-palette'
const HEX_CHARACTERS = '0123456789ABCDEF'

function randomHexColor(): string {
  return `#${Array.from(
    { length: 6 },
    () => HEX_CHARACTERS[Math.floor(Math.random() * HEX_CHARACTERS.length)],
  ).join('')}`
}

function getRelativeLuminance(hexColor: string): number {
  const channels = hexColor
    .slice(1)
    .match(/.{2}/g)
    ?.map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))

  if (!channels || channels.length !== 3) throw new Error('Expected a six-digit hex color.')
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function getContrastRatio(firstColor: string, secondColor: string): number {
  const firstLuminance = getRelativeLuminance(firstColor)
  const secondLuminance = getRelativeLuminance(secondColor)
  const lighter = Math.max(firstLuminance, secondLuminance)
  const darker = Math.min(firstLuminance, secondLuminance)
  return (lighter + 0.05) / (darker + 0.05)
}

function loadNeonPalette(): NeonPalette | null {
  if (typeof window === 'undefined') return null
  try {
    const storedPalette = window.localStorage.getItem(NEON_PALETTE_KEY)
    if (storedPalette === null) return null
    const parsedPalette: unknown = JSON.parse(storedPalette)
    if (
      typeof parsedPalette === 'object' &&
      parsedPalette !== null &&
      'backgroundColor' in parsedPalette &&
      'textColor' in parsedPalette &&
      typeof parsedPalette.backgroundColor === 'string' &&
      /^#[\dA-F]{6}$/i.test(parsedPalette.backgroundColor) &&
      typeof parsedPalette.textColor === 'string' &&
      /^#[\dA-F]{6}$/i.test(parsedPalette.textColor)
    ) {
      return {
        backgroundColor: parsedPalette.backgroundColor,
        textColor: parsedPalette.textColor,
      }
    }
    console.error(`Stored neon palette in "${NEON_PALETTE_KEY}" is invalid.`)
  } catch (error) {
    console.error(`Unable to load neon palette from "${NEON_PALETTE_KEY}".`, error)
  }
  return null
}

function randomNeonPalette(): NeonPalette {
  let backgroundColor = randomHexColor()
  let textColor = randomHexColor()

  while (getContrastRatio(backgroundColor, textColor) < 4.5) {
    backgroundColor = randomHexColor()
    textColor = randomHexColor()
  }

  return { backgroundColor, textColor }
}

function isUiTheme(value: string): value is UiTheme {
  return uiThemes.some((theme) => theme === value)
}

function loadUiTheme(): UiTheme | null {
  if (typeof window === 'undefined') return null
  try {
    const storedTheme = window.localStorage.getItem(UI_THEME_KEY)
    if (storedTheme === null) return null
    if (isUiTheme(storedTheme)) return storedTheme
    console.error(`Stored UI theme in "${UI_THEME_KEY}" is invalid.`)
  } catch (error) {
    console.error(`Unable to load UI theme from "${UI_THEME_KEY}".`, error)
  }
  return null
}

const tabs: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'feed', label: 'Feed', icon: Home },
  { id: 'chats', label: 'Chats', icon: MessageCircle },
  { id: 'videos', label: 'Videos', icon: PlaySquare },
]

function TabContent({
  activeTab,
  onChatRoomChange,
  themeLabel,
  onChangeTheme,
}: {
  activeTab: Tab
  onChatRoomChange: (isOpen: boolean) => void
  themeLabel: string
  onChangeTheme: () => void
}) {
  if (activeTab === 'feed') return <FeedScreen />
  if (activeTab === 'chats') {
    return (
      <ChatScreen
        onRoomChange={onChatRoomChange}
        themeLabel={themeLabel}
        onChangeTheme={onChangeTheme}
      />
    )
  }
  return <VideosScreen />
}

function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>('feed')
  const [chatRoomOpen, setChatRoomOpen] = useState(false)
  const [uiTheme, setUiTheme] = useState<UiTheme | null>(loadUiTheme)
  const [neonPalette, setNeonPalette] = useState<NeonPalette | null>(loadNeonPalette)
  const { chats } = useApp()
  const unreadCount = chats.reduce((total, chat) => total + chat.unreadCount, 0)
  const themeLabel = neonPalette
    ? 'Neon'
    : uiTheme
      ? uiTheme[0].toUpperCase() + uiTheme.slice(1)
      : 'Original'

  const cycleUiTheme = () => {
    setNeonPalette(null)
    setUiTheme((currentTheme) => {
      const currentIndex = currentTheme ? uiThemes.indexOf(currentTheme) : -1
      return uiThemes[(currentIndex + 1) % uiThemes.length]
    })
  }

  const randomizeColors = () => setNeonPalette(randomNeonPalette())

  useEffect(() => {
    if (uiTheme === null || typeof window === 'undefined') return
    try {
      window.localStorage.setItem(UI_THEME_KEY, uiTheme)
    } catch (error) {
      console.error(`Unable to save UI theme to "${UI_THEME_KEY}".`, error)
    }
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      if (neonPalette) {
        window.localStorage.setItem(NEON_PALETTE_KEY, JSON.stringify(neonPalette))
      } else {
        window.localStorage.removeItem(NEON_PALETTE_KEY)
      }
    } catch (error) {
      console.error(`Unable to save neon palette to "${NEON_PALETTE_KEY}".`, error)
    }
  }, [neonPalette])

  const neonStyle: CSSProperties | undefined = neonPalette
    ? ({
      '--brand-primary': neonPalette.backgroundColor,
      '--brand-dark': neonPalette.textColor,
      '--brand-soft': neonPalette.backgroundColor,
      '--brand-secondary': neonPalette.backgroundColor,
      '--brand-secondary-dark': neonPalette.textColor,
      '--brand-ring': neonPalette.backgroundColor,
      '--page-tint': neonPalette.backgroundColor,
      } as CSSProperties)
    : undefined

  return (
    <div
      className="app-shell relative mx-auto flex min-h-screen min-h-dvh w-full max-w-[430px] flex-col border-x border-gray-200 shadow-lg"
      data-ui-theme={neonPalette ? 'neon' : uiTheme ?? 'default'}
      style={neonStyle}
    >
      <TabContent
        activeTab={activeTab}
        onChatRoomChange={setChatRoomOpen}
        themeLabel={themeLabel}
        onChangeTheme={cycleUiTheme}
      />

      {!chatRoomOpen && (
        <nav
          aria-label="Main navigation"
          className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-[430px] border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
        >
          <div className="grid h-16 grid-cols-5">
            {tabs.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={id === 'chats' && unreadCount > 0 ? `${label}, ${unreadCount} unread` : label}
                  onClick={() => {
                    setActiveTab(id)
                    if (id !== 'chats') setChatRoomOpen(false)
                  }}
                  className={`relative flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${
                    isActive ? 'brand-accent-text' : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <span className="relative">
                    <Icon aria-hidden="true" size={22} strokeWidth={isActive ? 2.4 : 1.8} />
                    {id === 'chats' && unreadCount > 0 && (
                      <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </span>
                  {label}
                </button>
              )
            })}
            <button
              type="button"
              onClick={cycleUiTheme}
              aria-label={`Change UI color theme (currently ${themeLabel})`}
              title={`Change UI color theme · ${themeLabel}`}
              className={`flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${
                uiTheme ? 'brand-accent-text' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <Palette aria-hidden="true" size={21} />
              <span>Theme</span>
            </button>
            <button
              type="button"
              onClick={randomizeColors}
              aria-label="Randomize neon colors"
              title="Randomize neon colors"
              className="neon-action flex flex-col items-center justify-center gap-1 text-xs font-medium text-gray-700 transition-colors"
            >
              <Sparkles aria-hidden="true" size={21} />
              <span>Random</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  )
}

function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  )
}

export default App
