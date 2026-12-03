import { useState } from 'react'
import { Home, MessageCircle, PlaySquare } from 'lucide-react'
import ChatScreen from './components/ChatScreen'
import FeedScreen from './components/FeedScreen'
import { AppProvider, useApp } from './context/AppContext'

type Tab = 'feed' | 'chats' | 'videos'

const tabs: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'feed', label: 'Feed', icon: Home },
  { id: 'chats', label: 'Chats', icon: MessageCircle },
  { id: 'videos', label: 'Videos', icon: PlaySquare },
]

function TabContent({
  activeTab,
  onChatRoomChange,
}: {
  activeTab: Tab
  onChatRoomChange: (isOpen: boolean) => void
}) {
  const { videos } = useApp()
  if (activeTab === 'feed') return <FeedScreen />
  if (activeTab === 'chats') return <ChatScreen onRoomChange={onChatRoomChange} />

  const savedCount = videos.filter((video) => video.isSaved).length

  const content = {
    videos: {
      eyebrow: 'MADE FOR YOU',
      title: 'A little something to watch.',
      description: `${videos.length} videos in your library. ${savedCount} saved for later.`,
      icon: PlaySquare,
    },
  }.videos
  const Icon = content.icon

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-8 pb-24 text-center">
      <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
        <Icon aria-hidden="true" size={30} strokeWidth={1.8} />
      </div>
      <p className="mb-3 text-xs font-bold tracking-[0.2em] text-violet-700">
        {content.eyebrow}
      </p>
      <h1 className="max-w-xs text-3xl font-bold tracking-tight text-gray-950">
        {content.title}
      </h1>
      <p className="mt-3 max-w-xs text-sm leading-6 text-gray-500">
        {content.description}
      </p>
      <span className="mt-8 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-500 shadow-sm">
        More coming soon
      </span>
    </main>
  )
}

function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>('feed')
  const [chatRoomOpen, setChatRoomOpen] = useState(false)
  const { chats } = useApp()
  const unreadCount = chats.reduce((total, chat) => total + chat.unreadCount, 0)

  return (
    <div className="relative mx-auto flex min-h-screen min-h-dvh w-full max-w-[430px] flex-col border-x border-gray-200 bg-white shadow-lg">
      {activeTab === 'videos' && (
        <header className="flex items-center justify-between border-b border-gray-100 px-5 pb-4 pt-[calc(env(safe-area-inset-top)+1rem)]">
          <a
            className="text-xl font-extrabold tracking-tight text-gray-950"
            href="#feed"
            onClick={(event) => {
              event.preventDefault()
              setActiveTab('feed')
            }}
          >
            socially<span className="text-violet-600">.</span>
          </a>
          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
            All your people
          </span>
        </header>
      )}

      <TabContent activeTab={activeTab} onChatRoomChange={setChatRoomOpen} />

      {!chatRoomOpen && (
        <nav
          aria-label="Main navigation"
          className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-[430px] border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
        >
          <div className="grid h-16 grid-cols-3">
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
                    isActive ? 'text-violet-700' : 'text-gray-500 hover:text-gray-900'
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
