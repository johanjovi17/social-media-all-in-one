import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Bookmark,
  Maximize,
  Pause,
  Play,
  Search,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { SocialVideo } from '../data/mockData'

const categories = ['All', 'Music', 'Tech', 'Gaming', 'Vlogs', 'Design'] as const
const SUBSCRIPTIONS_KEY = 'socially-youtube-subscriptions'
const REACTIONS_KEY = 'socially-youtube-reactions'

type Reaction = -1 | 0 | 1

function readSubscriptions(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const storedValue = window.localStorage.getItem(SUBSCRIPTIONS_KEY)
    if (storedValue === null) return []

    const parsedValue: unknown = JSON.parse(storedValue)
    if (Array.isArray(parsedValue) && parsedValue.every((value) => typeof value === 'string')) {
      return parsedValue
    }

    console.error(`Stored subscriptions in "${SUBSCRIPTIONS_KEY}" have an invalid shape.`)
  } catch (error) {
    console.error(`Unable to load subscriptions from "${SUBSCRIPTIONS_KEY}".`, error)
  }
  return []
}

function readReactions(): Record<string, Reaction> {
  if (typeof window === 'undefined') return {}
  try {
    const storedValue = window.localStorage.getItem(REACTIONS_KEY)
    if (storedValue === null) return {}

    const parsedValue: unknown = JSON.parse(storedValue)
    if (
      typeof parsedValue === 'object' &&
      parsedValue !== null &&
      !Array.isArray(parsedValue) &&
      Object.values(parsedValue).every((value) => value === -1 || value === 0 || value === 1)
    ) {
      return parsedValue as Record<string, Reaction>
    }

    console.error(`Stored video reactions in "${REACTIONS_KEY}" have an invalid shape.`)
  } catch (error) {
    console.error(`Unable to load video reactions from "${REACTIONS_KEY}".`, error)
  }
  return {}
}

function getDurationInSeconds(duration: string): number {
  const [minutes, seconds] = duration.split(':').map(Number)
  return (minutes ?? 0) * 60 + (seconds ?? 0)
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

function VideoCard({
  video,
  isSaved,
  onOpen,
  onToggleSaved,
}: {
  video: SocialVideo
  isSaved: boolean
  onOpen: (video: SocialVideo) => void
  onToggleSaved: (videoId: string) => void
}) {
  return (
    <article className="border-b border-gray-100 pb-5">
      <button
        type="button"
        className="block w-full text-left"
        onClick={() => onOpen(video)}
        aria-label={`Watch ${video.title}`}
      >
        <span className="relative block aspect-video overflow-hidden bg-gray-100">
          <img
            src={video.thumbnail}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-white">
            {video.duration}
          </span>
        </span>
      </button>
      <div className="flex items-start gap-3 pt-3">
        <button
          type="button"
          onClick={() => onOpen(video)}
          className="flex min-w-0 flex-1 items-start gap-3 text-left"
          aria-label={`Watch ${video.title}`}
        >
          <img
            src={video.avatar}
            alt=""
            className="mt-0.5 size-10 shrink-0 rounded-full object-cover"
            loading="lazy"
          />
          <span className="min-w-0">
            <span className="line-clamp-2 block text-sm font-bold leading-5 text-gray-950">
              {video.title}
            </span>
            <span className="mt-1 block truncate text-xs leading-5 text-gray-500">
              {video.channel} · {video.views} · {video.uploadedAgo}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => onToggleSaved(video.id)}
          className={`mt-1 rounded-full p-2 transition-colors ${
            isSaved ? 'brand-accent-text' : 'text-gray-500 hover:bg-gray-100'
          }`}
          aria-label={isSaved ? 'Remove saved video' : 'Save video'}
          aria-pressed={isSaved}
        >
          <Bookmark aria-hidden="true" size={18} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>
    </article>
  )
}

function VideosScreen() {
  const { videos, toggleSavedVideo } = useApp()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>('All')
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null)
  const [subscriptions, setSubscriptions] = useState<string[]>(readSubscriptions)
  const [reactions, setReactions] = useState<Record<string, Reaction>>(readReactions)
  const [isPlaying, setIsPlaying] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const playerRef = useRef<HTMLDivElement>(null)
  const elapsedRef = useRef(0)

  const filteredVideos = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase()
    return videos.filter((video) => {
      const matchesCategory = activeCategory === 'All' || video.category === activeCategory
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [video.title, video.channel, video.category].some((value) =>
          value.toLocaleLowerCase().includes(normalizedQuery),
        )
      return matchesCategory && matchesQuery
    })
  }, [activeCategory, searchQuery, videos])
  const selectedVideo = videos.find((video) => video.id === selectedVideoId)
  const durationSeconds = selectedVideo ? getDurationInSeconds(selectedVideo.duration) : 0

  useEffect(() => {
    try {
      window.localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(subscriptions))
    } catch (error) {
      console.error(`Unable to save subscriptions to "${SUBSCRIPTIONS_KEY}".`, error)
    }
  }, [subscriptions])

  useEffect(() => {
    try {
      window.localStorage.setItem(REACTIONS_KEY, JSON.stringify(reactions))
    } catch (error) {
      console.error(`Unable to save video reactions to "${REACTIONS_KEY}".`, error)
    }
  }, [reactions])

  useEffect(() => {
    if (!isPlaying || durationSeconds === 0) return
    const intervalId = window.setInterval(() => {
      const nextElapsedSeconds = Math.min(elapsedRef.current + 1, durationSeconds)
      elapsedRef.current = nextElapsedSeconds
      setElapsedSeconds(nextElapsedSeconds)
      if (nextElapsedSeconds >= durationSeconds) {
        window.clearInterval(intervalId)
        setIsPlaying(false)
      }
    }, 1000)
    return () => window.clearInterval(intervalId)
  }, [durationSeconds, isPlaying])

  useEffect(() => {
    const updateFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === playerRef.current)
    }
    document.addEventListener('fullscreenchange', updateFullscreen)
    return () => document.removeEventListener('fullscreenchange', updateFullscreen)
  }, [])

  const openVideo = (video: SocialVideo) => {
    elapsedRef.current = 0
    setElapsedSeconds(0)
    setIsPlaying(false)
    setSelectedVideoId(video.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleSubscription = (channel: string) => {
    setSubscriptions((current) =>
      current.includes(channel)
        ? current.filter((subscribedChannel) => subscribedChannel !== channel)
        : [...current, channel],
    )
  }

  const toggleReaction = (reaction: Exclude<Reaction, 0>) => {
    if (!selectedVideo) return
    setReactions((current) => ({
      ...current,
      [selectedVideo.id]: current[selectedVideo.id] === reaction ? 0 : reaction,
    }))
  }

  const toggleFullscreen = async () => {
    const player = playerRef.current
    if (!player) return

    try {
      if (document.fullscreenElement === player) {
        await document.exitFullscreen()
      } else {
        await player.requestFullscreen()
      }
    } catch (error) {
      console.error('Unable to toggle fullscreen video playback.', error)
    }
  }

  return (
    <div className="min-w-0 flex-1 pb-20">
      <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="flex items-center gap-3 px-4 pb-3 pt-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-label="YouTube">
            <svg aria-hidden="true" viewBox="0 0 32 23" className="h-5 w-7">
              <rect width="32" height="23" rx="6" className="brand-accent-fill" />
              <path d="M13 6.5 22 11.5 13 16.5Z" fill="white" />
            </svg>
            <span className="text-lg font-extrabold tracking-tight text-gray-950">YouTube</span>
          </div>
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-gray-100 px-3 text-gray-500 focus-within:ring-2 focus-within:ring-gray-300">
            <Search aria-hidden="true" size={17} className="shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search videos"
              aria-label="Search videos by title, channel, or category"
              className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-500 [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="shrink-0 rounded-full p-0.5 text-gray-500 hover:bg-gray-200"
                aria-label="Clear search"
              >
                <X aria-hidden="true" size={16} />
              </button>
            )}
          </label>
        </div>
        <nav
          aria-label="Video categories"
          className="video-categories flex gap-2 overflow-x-auto px-4 pb-3"
        >
          {categories.map((category) => {
            const isActive = category === activeCategory
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={isActive}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'brand-accent-bg text-white'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            )
          })}
        </nav>
      </header>

      <main>
        {selectedVideo ? (
          <section aria-label="Video player">
            <div
              ref={playerRef}
              className={`relative aspect-video overflow-hidden bg-black ${
                isFullscreen ? 'h-full w-full' : ''
              }`}
            >
              <img
                src={selectedVideo.thumbnail}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/15" />
              <button
                type="button"
                onClick={() => setIsPlaying((current) => !current)}
                className="absolute inset-0 flex items-center justify-center text-white"
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm">
                  {isPlaying ? (
                    <Pause aria-hidden="true" size={27} fill="currentColor" />
                  ) : (
                    <Play aria-hidden="true" size={27} fill="currentColor" />
                  )}
                </span>
              </button>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-8">
                <input
                  type="range"
                  min={0}
                  max={durationSeconds}
                  value={elapsedSeconds}
                  onChange={(event) => {
                    const nextElapsedSeconds = Number(event.target.value)
                    elapsedRef.current = nextElapsedSeconds
                    setElapsedSeconds(nextElapsedSeconds)
                    if (nextElapsedSeconds >= durationSeconds) setIsPlaying(false)
                  }}
                  aria-label="Video playback position"
                  className="brand-range watch-progress w-full"
                />
                <div className="flex items-center justify-between text-[11px] font-medium text-white">
                  <span>
                    {formatTime(elapsedSeconds)} / {selectedVideo.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleFullscreen()}
                    className="rounded p-1 hover:bg-white/20"
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  >
                    <Maximize aria-hidden="true" size={17} />
                  </button>
                </div>
              </div>
            </div>

            <div className="px-4 pt-4">
              <button
                type="button"
                onClick={() => setSelectedVideoId(null)}
                className="mb-3 text-xs font-semibold text-gray-500 hover:text-gray-900"
              >
                ← Back to videos
              </button>
              <h1 className="text-lg font-bold leading-6 text-gray-950">{selectedVideo.title}</h1>
              <p className="mt-1 text-xs text-gray-500">
                {selectedVideo.views} · {selectedVideo.uploadedAgo}
              </p>

              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={selectedVideo.avatar}
                    alt=""
                    className="size-10 shrink-0 rounded-full object-cover"
                  />
                  <span className="truncate text-sm font-bold text-gray-900">
                    {selectedVideo.channel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSubscription(selectedVideo.channel)}
                  aria-pressed={subscriptions.includes(selectedVideo.channel)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    subscriptions.includes(selectedVideo.channel)
                      ? 'bg-gray-100 text-gray-700'
                      : 'brand-accent-bg text-white hover:brightness-90'
                  }`}
                >
                  {subscriptions.includes(selectedVideo.channel) ? 'Subscribed' : 'Subscribe'}
                </button>
              </div>

              <div className="mt-4 flex gap-2 border-b border-gray-100 pb-4">
                <button
                  type="button"
                  onClick={() => toggleReaction(1)}
                  aria-pressed={reactions[selectedVideo.id] === 1}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                    reactions[selectedVideo.id] === 1
                      ? 'brand-accent-bg text-white'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <ThumbsUp aria-hidden="true" size={16} />
                  Like
                </button>
                <button
                  type="button"
                  onClick={() => toggleReaction(-1)}
                  aria-pressed={reactions[selectedVideo.id] === -1}
                  aria-label="Dislike video"
                  className={`rounded-full px-4 py-2 ${
                    reactions[selectedVideo.id] === -1
                      ? 'brand-accent-bg text-white'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <ThumbsDown aria-hidden="true" size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSavedVideo(selectedVideo.id)}
                  aria-pressed={selectedVideo.isSaved}
                  aria-label={selectedVideo.isSaved ? 'Remove saved video' : 'Save video'}
                  className={`ml-auto rounded-full px-3 py-2 ${
                    selectedVideo.isSaved
                      ? 'brand-soft-button'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <Bookmark
                    aria-hidden="true"
                    size={16}
                    fill={selectedVideo.isSaved ? 'currentColor' : 'none'}
                  />
                </button>
              </div>

              <div className="pb-5 pt-4">
                <h2 className="mb-3 text-base font-bold text-gray-950">Up Next</h2>
                <div className="space-y-4">
                  {videos
                    .filter((video) => video.id !== selectedVideo.id)
                    .map((video) => (
                      <button
                        key={video.id}
                        type="button"
                        onClick={() => openVideo(video)}
                        className="flex w-full items-start gap-3 text-left"
                      >
                        <span className="relative block aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                          <img
                            src={video.thumbnail}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                          <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[10px] font-semibold text-white">
                            {video.duration}
                          </span>
                        </span>
                        <span className="min-w-0 pt-0.5">
                          <span className="line-clamp-2 block text-sm font-bold leading-5 text-gray-900">
                            {video.title}
                          </span>
                          <span className="mt-1 block truncate text-xs leading-5 text-gray-500">
                            {video.channel}
                          </span>
                          <span className="block truncate text-xs leading-5 text-gray-500">
                            {video.views} · {video.uploadedAgo}
                          </span>
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section aria-label="Videos" className="space-y-5 px-4 pt-4">
            {filteredVideos.length > 0 ? (
              filteredVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  isSaved={video.isSaved}
                  onOpen={openVideo}
                  onToggleSaved={toggleSavedVideo}
                />
              ))
            ) : (
              <p className="px-4 py-12 text-center text-sm text-gray-500">
                No videos found. Try another search or category.
              </p>
            )}
          </section>
        )}
      </main>
    </div>
  )
}

export default VideosScreen
