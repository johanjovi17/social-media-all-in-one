import { useState } from 'react'
import { Home, MessageCircle, PlaySquare } from 'lucide-react'
import ChatScreen from './components/ChatScreen'
import FeedScreen from './components/FeedScreen'
import VideosScreen from './components/VideosScreen'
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
  if (activeTab === 'feed') return <FeedScreen />
  if (activeTab === 'chats') return <ChatScreen onRoomChange={onChatRoomChange} />
  return <VideosScreen />
}

function AppShell() {
  const [activeTab, setActiveTab] = useState<Tab>('feed')
  const [chatRoomOpen, setChatRoomOpen] = useState(false)
  const { chats } = useApp()
  const unreadCount = chats.reduce((total, chat) => total + chat.unreadCount, 0)

  return (
    <div className="relative mx-auto flex min-h-screen min-h-dvh w-full max-w-[430px] flex-col border-x border-gray-200 bg-white shadow-lg">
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
