import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  Camera,
  CheckCheck,
  MoreVertical,
  Palette,
  Phone,
  Search,
  Send,
  Smile,
  Video,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { ChatMessage, ChatThread } from '../data/mockData'

const simulatedReplies = [
  'That sounds great! 😊',
  'Haha, totally 😄',
  'I’m in! What time works for you?',
  'Nice! Tell me more',
  'Sounds like a plan 🙌',
  'Let me check and get back to you!',
]

const emojiOptions = ['😊', '❤️', '😂', '🙌', '✨', '👍', '🥹', '🎉']

function formatTimestamp(timestamp: string) {
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return timestamp

  const today = new Date()
  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return date.toLocaleDateString([], { weekday: 'short' })
}

function previewMessage(message?: ChatMessage) {
  if (!message) return 'Start a conversation'
  const prefix = message.sender === 'me' ? 'You: ' : ''
  return `${prefix}${message.text}`
}

function ChatList({
  chats,
  onSelect,
}: {
  chats: ChatThread[]
  onSelect: (chat: ChatThread) => void
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filteredChats = chats.filter(
    (chat) =>
      (filter === 'all' || chat.unreadCount > 0) &&
      (chat.name.toLocaleLowerCase().includes(normalizedQuery) ||
        chat.messages.some((message) =>
          message.text.toLocaleLowerCase().includes(normalizedQuery),
        )),
  )

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-white pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="flex items-center justify-between px-5 pb-3">
          <h1 className="brand-accent-text text-[26px] font-bold tracking-tight">WhatsApp</h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Open camera"
              className="rounded-full p-2 text-gray-700 hover:bg-gray-100"
            >
              <Camera aria-hidden="true" size={21} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              aria-label="More options"
              className="rounded-full p-2 text-gray-700 hover:bg-gray-100"
            >
              <MoreVertical aria-hidden="true" size={21} strokeWidth={1.8} />
            </button>
          </div>
        </div>
        <div className="px-4 pb-2">
          <label className="flex h-10 items-center gap-2 rounded-lg bg-[#f0f2f5] px-3 text-gray-500">
            <Search aria-hidden="true" size={18} className="shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or message"
              aria-label="Search chats by name or message"
              className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-500"
            />
          </label>
        </div>
        <div className="flex gap-2 overflow-x-auto px-4 pb-3">
          {([
            { id: 'all', label: `All${filter === 'all' ? ` · ${chats.length}` : ''}` },
            {
              id: 'unread',
              label: `Unread${filter === 'unread' ? ` · ${chats.filter((chat) => chat.unreadCount > 0).length}` : ''}`,
            },
          ] as const).map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
                filter === id
                  ? 'bg-[#d9fdd3] text-[#075e54]'
                  : 'bg-[#f0f2f5] text-gray-600 hover:bg-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 bg-white pb-24">
        {filteredChats.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-gray-500">
            {filter === 'unread' && !query
              ? 'You’re all caught up.'
              : `No chats or messages match “${query}”.`}
          </p>
        ) : (
          filteredChats.map((chat) => {
            const lastMessage = chat.messages.at(-1)
            return (
              <button
                key={chat.id}
                type="button"
                onClick={() => onSelect(chat)}
                className="flex w-full items-center gap-3 border-b border-gray-100 px-4 py-3 text-left transition-colors hover:bg-gray-50"
              >
                <span className="relative shrink-0">
                  <img
                    src={chat.avatar}
                    alt=""
                    className="size-14 rounded-full object-cover"
                  />
                  {chat.isOnline && (
                    <span className="brand-accent-bg absolute bottom-0 right-0 size-3 rounded-full border-2 border-white" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[15px] font-semibold text-gray-950">
                      {chat.name}
                    </span>
                    <span
                      className={`shrink-0 text-[11px] ${
                        chat.unreadCount ? 'brand-accent-text' : 'text-gray-400'
                      }`}
                    >
                      {lastMessage ? formatTimestamp(lastMessage.timestamp) : ''}
                    </span>
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] text-gray-500">
                      {previewMessage(lastMessage)}
                    </span>
                    {chat.unreadCount > 0 && (
                      <span className="brand-accent-bg flex size-5 shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white">
                        {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            )
          })
        )}
      </main>
    </div>
  )
}

function ChatRoom({
  chat,
  onBack,
  themeLabel,
  onChangeTheme,
}: {
  chat: ChatThread
  onBack: () => void
  themeLabel: string
  onChangeTheme: () => void
}) {
  const { sendMessage, addChatReply } = useApp()
  const [messageText, setMessageText] = useState('')
  const [pendingReplies, setPendingReplies] = useState(0)
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const isTyping = pendingReplies > 0

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [chat.messages, isTyping])

  const handleSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = messageText.trim()
    if (!text) return

    sendMessage(chat.id, text)
    setMessageText('')
    setEmojiPickerOpen(false)
    setPendingReplies((current) => current + 1)

    const reply = simulatedReplies[Math.floor(Math.random() * simulatedReplies.length)]
    window.setTimeout(() => {
      addChatReply(chat.id, chat.name, reply)
      setPendingReplies((current) => Math.max(0, current - 1))
    }, 1500)
  }

  return (
    <section className="fixed inset-0 z-20 mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col border-x border-gray-200 bg-[#EFEAE2]">
      <header className="brand-chat-header z-10 flex shrink-0 items-center gap-2 px-2 pb-3 pt-[calc(env(safe-area-inset-top)+0.5rem)] text-white shadow-sm">
        <button
          type="button"
          aria-label="Back to chats"
          onClick={onBack}
          className="rounded-full p-2 hover:bg-white/10"
        >
          <ArrowLeft aria-hidden="true" size={22} />
        </button>
        <img
          src={chat.avatar}
          alt=""
          className="size-10 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold">{chat.name}</p>
          <p aria-live="polite" className="text-xs text-white/80">
            {isTyping ? 'typing…' : chat.isOnline ? 'online' : 'last seen recently'}
          </p>
        </div>
        <button
          type="button"
          aria-label="Start video call"
          className="rounded-full p-2 hover:bg-white/10"
        >
          <Video aria-hidden="true" size={20} />
        </button>
        <button
          type="button"
          aria-label="Start voice call"
          className="rounded-full p-2 hover:bg-white/10"
        >
          <Phone aria-hidden="true" size={19} />
        </button>
        <button
          type="button"
          aria-label={`Change UI color theme (currently ${themeLabel})`}
          onClick={onChangeTheme}
          className="rounded-full p-2 hover:bg-white/10"
        >
          <Palette aria-hidden="true" size={19} />
        </button>
        <button
          type="button"
          aria-label="More chat options"
          className="rounded-full p-2 hover:bg-white/10"
        >
          <MoreVertical aria-hidden="true" size={21} />
        </button>
      </header>

      <div
        role="log"
        aria-label={`Messages with ${chat.name}`}
        aria-live="polite"
        className="chat-wallpaper min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-4"
      >
        {chat.messages.map((message) => {
          const isOutgoing = message.sender === 'me'
          return (
            <div
              key={message.id}
              className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[84%] rounded-xl px-3 py-2 shadow-sm ${
                  isOutgoing
                    ? 'rounded-br-sm brand-soft-bg'
                    : 'rounded-bl-sm bg-white'
                }`}
              >
                <p className="whitespace-pre-wrap break-words text-[14px] leading-5 text-gray-900">
                  {message.text}
                </p>
                <div className="mt-1 flex items-center justify-end gap-1">
                  <time className="text-[10px] leading-none text-gray-500">
                    {formatTimestamp(message.timestamp)}
                  </time>
                  {isOutgoing && (
                    <CheckCheck
                      aria-label="Read"
                      size={15}
                      strokeWidth={2}
                      className="brand-accent-text"
                    />
                  )}
                </div>
              </div>
            </div>
          )
        })}
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1 rounded-xl rounded-bl-sm bg-white px-3 py-3 shadow-sm">
              <span className="typing-dot" />
              <span className="typing-dot animation-delay-150" />
              <span className="typing-dot animation-delay-300" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {emojiPickerOpen && (
        <div className="flex shrink-0 justify-around border-t border-gray-200 bg-white px-2 py-2">
          {emojiOptions.map((emoji) => (
            <button
              key={emoji}
              type="button"
              aria-label={`Insert ${emoji}`}
              onClick={() => setMessageText((text) => `${text}${emoji}`)}
              className="rounded-lg p-2 text-xl hover:bg-gray-100"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={handleSend}
        className="flex shrink-0 items-center gap-2 bg-[#F0F2F5] px-2 py-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)]"
      >
        <button
          type="button"
          aria-label={emojiPickerOpen ? 'Close emoji picker' : 'Open emoji picker'}
          onClick={() => setEmojiPickerOpen((open) => !open)}
          className="shrink-0 rounded-full p-2 text-gray-500"
        >
          <Smile aria-hidden="true" size={24} />
        </button>
        <input
          value={messageText}
          onChange={(event) => setMessageText(event.target.value)}
          aria-label="Type a message"
          placeholder="Message"
          maxLength={1000}
          className="h-11 min-w-0 flex-1 rounded-full bg-white px-4 text-sm text-gray-900 outline-none placeholder:text-gray-400"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!messageText.trim()}
          className="brand-accent-bg flex size-11 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:brightness-90 disabled:bg-gray-300"
        >
          <Send aria-hidden="true" size={19} className="translate-x-px" />
        </button>
      </form>
    </section>
  )
}

export default function ChatScreen({
  onRoomChange,
  themeLabel,
  onChangeTheme,
}: {
  onRoomChange: (isOpen: boolean) => void
  themeLabel: string
  onChangeTheme: () => void
}) {
  const { chats, markChatRead } = useApp()
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const activeChat = chats.find((chat) => chat.id === activeChatId)

  const openChat = (chat: ChatThread) => {
    markChatRead(chat.id)
    setActiveChatId(chat.id)
    onRoomChange(true)
  }

  const closeChat = () => {
    setActiveChatId(null)
    onRoomChange(false)
  }

  return activeChat ? (
    <ChatRoom
      key={activeChat.id}
      chat={activeChat}
      onBack={closeChat}
      themeLabel={themeLabel}
      onChangeTheme={onChangeTheme}
    />
  ) : (
    <ChatList chats={chats} onSelect={openChat} />
  )
}
