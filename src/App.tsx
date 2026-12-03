import { useEffect, useState } from 'react'
import { Home, MessageCircle, Palette, PlaySquare } from 'lucide-react'
import ChatScreen from './components/ChatScreen'
import FeedScreen from './components/FeedScreen'
import VideosScreen from './components/VideosScreen'
import { AppProvider, useApp } from './context/AppContext'

type Tab = 'feed' | 'chats' | 'videos'
type UiTheme = 'instagram' | 'whatsapp' | 'youtube'

const uiThemes: UiTheme[] = ['instagram', 'whatsapp', 'youtube']
const UI_THEME_KEY = 'socially-ui-theme'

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
  const { chats } = useApp()
  const unreadCount = chats.reduce((total, chat) => total + chat.unreadCount, 0)
  const themeLabel = uiTheme ? uiTheme[0].toUpperCase() + uiTheme.slice(1) : 'Original'

  const cycleUiTheme = () => {
    setUiTheme((currentTheme) => {
      const currentIndex = currentTheme ? uiThemes.indexOf(currentTheme) : -1
      return uiThemes[(currentIndex + 1) % uiThemes.length]
    })
  }

  useEffect(() => {
    if (uiTheme === null || typeof window === 'undefined') return
    try {
      window.localStorage.setItem(UI_THEME_KEY, uiTheme)
    } catch (error) {
      console.error(`Unable to save UI theme to "${UI_THEME_KEY}".`, error)
    }
  })

  return (
    <div
      className="app-shell relative mx-auto flex min-h-screen min-h-dvh w-full max-w-[430px] flex-col border-x border-gray-200 bg-white shadow-lg"
      data-ui-theme={uiTheme ?? 'default'}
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
          <div className="grid h-16 grid-cols-4">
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
              <span>{uiTheme ?? 'Theme'}</span>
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
