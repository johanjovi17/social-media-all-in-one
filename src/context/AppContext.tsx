import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  initialChats,
  initialPosts,
  initialVideos,
  type ChatMessage,
  type ChatThread,
  type PostComment,
  type SocialPost,
  type SocialVideo,
} from '../data/mockData'

type AppState = {
  posts: SocialPost[]
  chats: ChatThread[]
  videos: SocialVideo[]
}

type StoredPost = Omit<SocialPost, 'isSaved'> & { isSaved?: boolean }
type StoredAppState = Omit<AppState, 'posts'> & { posts: StoredPost[] }

interface AppContextValue extends AppState {
  toggleLike: (postId: string) => void
  toggleSavedPost: (postId: string) => void
  addComment: (postId: string, username: string, text: string) => void
  createPost: (post: Pick<SocialPost, 'image' | 'caption' | 'location'>) => void
  sendMessage: (chatId: string, text: string) => void
  addChatReply: (chatId: string, sender: string, text: string) => void
  markChatRead: (chatId: string) => void
  toggleSavedVideo: (videoId: string) => void
}

const STORAGE_KEY = 'socially-app-state'
const initialState: AppState = {
  posts: initialPosts,
  chats: initialChats,
  videos: initialVideos,
}

const AppContext = createContext<AppContextValue | null>(null)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isComment(value: unknown): value is PostComment {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.username === 'string' &&
    typeof value.text === 'string' &&
    typeof value.timestamp === 'string'
  )
}

function isPost(value: unknown): value is StoredPost {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.username === 'string' &&
    typeof value.avatar === 'string' &&
    typeof value.location === 'string' &&
    typeof value.image === 'string' &&
    typeof value.caption === 'string' &&
    typeof value.likes === 'number' &&
    typeof value.isLiked === 'boolean' &&
    (value.isSaved === undefined || typeof value.isSaved === 'boolean') &&
    Array.isArray(value.comments) &&
    value.comments.every(isComment)
  )
}

function isMessage(value: unknown): value is ChatMessage {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.sender === 'string' &&
    typeof value.text === 'string' &&
    typeof value.timestamp === 'string'
  )
}

function isChat(value: unknown): value is ChatThread {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.avatar === 'string' &&
    typeof value.isOnline === 'boolean' &&
    typeof value.unreadCount === 'number' &&
    Array.isArray(value.messages) &&
    value.messages.every(isMessage)
  )
}

function isVideo(value: unknown): value is SocialVideo {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.channel === 'string' &&
    typeof value.avatar === 'string' &&
    typeof value.thumbnail === 'string' &&
    typeof value.views === 'string' &&
    typeof value.uploadedAgo === 'string' &&
    typeof value.duration === 'string' &&
    typeof value.category === 'string' &&
    typeof value.isSaved === 'boolean'
  )
}

function isStoredState(value: unknown): value is StoredAppState {
  return (
    isRecord(value) &&
    Array.isArray(value.posts) &&
    value.posts.every(isPost) &&
    Array.isArray(value.chats) &&
    value.chats.every(isChat) &&
    Array.isArray(value.videos) &&
    value.videos.every(isVideo)
  )
}

function loadInitialState(): AppState {
  if (typeof window === 'undefined') return initialState

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY)
    if (storedValue === null) return initialState

    const parsedValue: unknown = JSON.parse(storedValue)
    if (!isStoredState(parsedValue)) {
      console.error(`Stored app data in "${STORAGE_KEY}" has an invalid shape. Using mock data.`)
      return initialState
    }

    return {
      ...parsedValue,
      posts: parsedValue.posts.map((post) => ({ ...post, isSaved: post.isSaved ?? false })),
    }
  } catch (error) {
    console.error(`Unable to load app data from "${STORAGE_KEY}". Using mock data.`, error)
    return initialState
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitialState)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.error(`Unable to save app data to "${STORAGE_KEY}".`, error)
    }
  }, [state])

  const toggleLike = (postId: string) => {
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              isLiked: !post.isLiked,
              likes: post.likes + (post.isLiked ? -1 : 1),
            }
          : post,
      ),
    }))
  }

  const toggleSavedPost = (postId: string) => {
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) =>
        post.id === postId ? { ...post, isSaved: !post.isSaved } : post,
      ),
    }))
  }

  const addComment = (postId: string, username: string, text: string) => {
    const trimmedText = text.trim()
    if (!trimmedText) throw new Error('Comment text cannot be empty.')

    const comment: PostComment = {
      id: crypto.randomUUID(),
      username,
      text: trimmedText,
      timestamp: new Date().toISOString(),
    }
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) =>
        post.id === postId ? { ...post, comments: [...post.comments, comment] } : post,
      ),
    }))
  }

  const createPost = (post: Pick<SocialPost, 'image' | 'caption' | 'location'>) => {
    const newPost: SocialPost = {
      id: crypto.randomUUID(),
      username: 'you',
      avatar: 'https://picsum.photos/seed/you-avatar/96/96',
      location: post.location.trim() || 'Somewhere',
      image: post.image,
      caption: post.caption.trim(),
      likes: 0,
      isLiked: false,
      isSaved: false,
      comments: [],
    }

    setState((current) => ({ ...current, posts: [newPost, ...current.posts] }))
  }

  const sendMessage = (chatId: string, text: string) => {
    const trimmedText = text.trim()
    if (!trimmedText) throw new Error('Message text cannot be empty.')

    const message: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'me',
      text: trimmedText,
      timestamp: new Date().toISOString(),
    }
    setState((current) => ({
      ...current,
      chats: current.chats.map((chat) =>
        chat.id === chatId ? { ...chat, messages: [...chat.messages, message] } : chat,
      ),
    }))
  }

  const addChatReply = (chatId: string, sender: string, text: string) => {
    const reply: ChatMessage = {
      id: crypto.randomUUID(),
      sender,
      text,
      timestamp: new Date().toISOString(),
    }

    setState((current) => ({
      ...current,
      chats: current.chats.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              messages: [...chat.messages, reply],
            }
          : chat,
      ),
    }))
  }

  const markChatRead = (chatId: string) => {
    setState((current) => ({
      ...current,
      chats: current.chats.map((chat) =>
        chat.id === chatId ? { ...chat, unreadCount: 0 } : chat,
      ),
    }))
  }

  const toggleSavedVideo = (videoId: string) => {
    setState((current) => ({
      ...current,
      videos: current.videos.map((video) =>
        video.id === videoId ? { ...video, isSaved: !video.isSaved } : video,
      ),
    }))
  }

  return (
    <AppContext.Provider
      value={{
        ...state,
        toggleLike,
        toggleSavedPost,
        addComment,
        createPost,
        sendMessage,
        addChatReply,
        markChatRead,
        toggleSavedVideo,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

// A context hook belongs beside its provider even though Fast Refresh expects component-only exports.
// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const context = useContext(AppContext)
  if (context === null) {
    throw new Error('useApp must be used within an AppProvider.')
  }
  return context
}
