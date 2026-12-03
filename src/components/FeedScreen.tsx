import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import {
  Bookmark,
  Check,
  Heart,
  MoreHorizontal,
  Plus,
  Send,
  X,
  MessageCircle,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { initialStories, type SocialPost, type SocialStory } from '../data/mockData'

function StoriesTray({ onSelect }: { onSelect: (story: SocialStory) => void }) {
  return (
    <section aria-label="Stories" className="border-b border-gray-100 py-4">
      <div className="story-tray flex gap-4 overflow-x-auto px-4">
        {initialStories.map((story) => (
          <button
            key={story.id}
            type="button"
            onClick={() => onSelect(story)}
            className="flex w-[66px] shrink-0 flex-col items-center gap-1.5"
            aria-label={`View ${story.username}`}
          >
            <span
              className={`relative rounded-full p-[2.5px] ${
                story.isOwn
                  ? 'bg-gray-200'
                  : 'bg-gradient-to-tr from-yellow-400 via-rose-500 to-purple-600'
              }`}
            >
              <span className="block rounded-full bg-white p-[2px]">
                <img
                  src={story.avatar}
                  alt=""
                  className="size-14 rounded-full object-cover"
                />
              </span>
              {story.isOwn && (
                <span className="absolute bottom-0 right-0 flex size-5 items-center justify-center rounded-full border-2 border-white bg-sky-500 text-white">
                  <Plus aria-hidden="true" size={13} strokeWidth={3} />
                </span>
              )}
            </span>
            <span className="w-full truncate text-center text-[11px] text-gray-700">
              {story.username}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

function StoryViewer({
  story,
  onClose,
}: {
  story: SocialStory
  onClose: () => void
}) {
  useEffect(() => {
    const timeout = window.setTimeout(onClose, 4000)
    return () => window.clearTimeout(timeout)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${story.username}'s story`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black"
      onClick={onClose}
    >
      <div className="relative h-full w-full max-w-[430px] overflow-hidden bg-gray-950 sm:h-[min(90dvh,820px)] sm:rounded-2xl">
        <img
          src={story.image}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/20" />
        <div className="absolute inset-x-3 top-[calc(env(safe-area-inset-top)+0.75rem)] h-1 overflow-hidden rounded-full bg-white/40">
          <div className="story-progress h-full rounded-full bg-white" />
        </div>
        <div className="absolute inset-x-4 top-[calc(env(safe-area-inset-top)+1.5rem)] flex items-center gap-3 text-white">
          <img
            src={story.avatar}
            alt=""
            className="size-9 rounded-full border border-white/70 object-cover"
          />
          <span className="text-sm font-semibold">{story.username}</span>
          <button
            type="button"
            aria-label="Close story"
            className="ml-auto rounded-full p-2"
            onClick={onClose}
          >
            <X aria-hidden="true" size={22} />
          </button>
        </div>
      </div>
    </div>
  )
}

function CommentForm({
  onSubmit,
  compact = false,
}: {
  onSubmit: (text: string) => void
  compact?: boolean
}) {
  const [text, setText] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    onSubmit(trimmed)
    setText('')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex items-center gap-3 ${compact ? 'border-t border-gray-100 px-4 py-3' : ''}`}
    >
      {!compact && (
        <img
          src="https://picsum.photos/seed/you-avatar/96/96"
          alt=""
          className="size-8 shrink-0 rounded-full object-cover"
        />
      )}
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-label="Add a comment"
        placeholder="Add a comment..."
        className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
      />
      <button
        type="submit"
        disabled={!text.trim()}
        className="text-sm font-semibold text-sky-600 disabled:text-sky-300"
      >
        Post
      </button>
    </form>
  )
}

function PostCard({
  post,
  onOpenComments,
  onShare,
}: {
  post: SocialPost
  onOpenComments: (postId: string) => void
  onShare: (post: SocialPost) => void
}) {
  const { toggleLike, toggleSavedPost, addComment } = useApp()
  const [commentMenuOpen, setCommentMenuOpen] = useState(false)
  const [showDoubleTapHeart, setShowDoubleTapHeart] = useState(false)
  const lastTap = useRef(0)
  const heartTimeout = useRef<number | undefined>(undefined)

  useEffect(
    () => () => {
      if (heartTimeout.current !== undefined) window.clearTimeout(heartTimeout.current)
    },
    [],
  )

  const handleMediaTap = () => {
    const now = Date.now()
    if (now - lastTap.current < 350) {
      lastTap.current = 0
      if (!post.isLiked) toggleLike(post.id)
      setShowDoubleTapHeart(true)
      if (heartTimeout.current !== undefined) window.clearTimeout(heartTimeout.current)
      heartTimeout.current = window.setTimeout(() => setShowDoubleTapHeart(false), 850)
    } else {
      lastTap.current = now
    }
  }

  const handleInlineComment = (text: string) => {
    addComment(post.id, 'you', text)
  }

  return (
    <article id={post.id} className="border-b border-gray-100 pb-3">
      <header className="flex items-center gap-3 px-4 py-3">
        <img
          src={post.avatar}
          alt=""
          className="size-10 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-950">{post.username}</p>
          <p className="truncate text-xs text-gray-500">{post.location}</p>
        </div>
        <div className="relative">
          <button
            type="button"
            aria-label={`More options for ${post.username}'s post`}
            aria-expanded={commentMenuOpen}
            onClick={() => setCommentMenuOpen((open) => !open)}
            className="rounded-full p-2 text-gray-800 hover:bg-gray-100"
          >
            <MoreHorizontal aria-hidden="true" size={21} />
          </button>
          {commentMenuOpen && (
            <div className="absolute right-0 top-10 z-20 w-40 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  toggleSavedPost(post.id)
                  setCommentMenuOpen(false)
                }}
                className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
              >
                {post.isSaved ? 'Remove from saved' : 'Save post'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onShare(post)
                  setCommentMenuOpen(false)
                }}
                className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
              >
                Copy or share link
              </button>
            </div>
          )}
        </div>
      </header>

      <button
        type="button"
        aria-label={`Photo by ${post.username}; double tap to like`}
        onClick={handleMediaTap}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-gray-100"
      >
        <img src={post.image} alt={post.caption} className="size-full object-cover" />
        {showDoubleTapHeart && (
          <Heart
            aria-hidden="true"
            className="double-tap-heart absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 fill-white text-white drop-shadow-lg"
            size={88}
            strokeWidth={1.2}
          />
        )}
      </button>

      <div className="px-4">
        <div className="flex items-center gap-4 py-2.5">
          <button
            type="button"
            aria-label={post.isLiked ? 'Unlike post' : 'Like post'}
            onClick={() => toggleLike(post.id)}
            className={`transition-transform active:scale-90 ${post.isLiked ? 'text-rose-500' : 'text-gray-900 hover:text-gray-500'}`}
          >
            <Heart
              aria-hidden="true"
              size={25}
              strokeWidth={1.8}
              className={post.isLiked ? 'fill-rose-500' : ''}
            />
          </button>
          <button
            type="button"
            aria-label={`View comments on ${post.username}'s post`}
            onClick={() => onOpenComments(post.id)}
            className="text-gray-900 hover:text-gray-500"
          >
            <MessageCircle aria-hidden="true" size={24} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            aria-label={`Share ${post.username}'s post`}
            onClick={() => onShare(post)}
            className="text-gray-900 hover:text-gray-500"
          >
            <Send aria-hidden="true" size={23} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            aria-label={post.isSaved ? 'Remove saved post' : 'Save post'}
            onClick={() => toggleSavedPost(post.id)}
            className="ml-auto text-gray-900 hover:text-gray-500"
          >
            <Bookmark
              aria-hidden="true"
              size={24}
              strokeWidth={1.8}
              className={post.isSaved ? 'fill-gray-900' : ''}
            />
          </button>
        </div>

        <p className="text-sm font-semibold text-gray-950">
          {new Intl.NumberFormat('en-US').format(post.likes)} likes
        </p>
        <p className="mt-1 text-sm leading-5 text-gray-900">
          <span className="mr-1 font-semibold">{post.username}</span>
          {post.caption}
        </p>
        <button
          type="button"
          onClick={() => onOpenComments(post.id)}
          className="mt-1 block text-left text-sm text-gray-500"
        >
          View all {post.comments.length} comments
        </button>
        <div className="mt-2">
          <CommentForm onSubmit={handleInlineComment} />
        </div>
      </div>
    </article>
  )
}

function CommentsDrawer({
  post,
  onClose,
}: {
  post: SocialPost
  onClose: () => void
}) {
  const { addComment } = useApp()

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/40"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="comments-heading"
        className="flex max-h-[85dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-2xl bg-white pb-[calc(env(safe-area-inset-bottom)+0.5rem)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="relative flex items-center justify-center border-b border-gray-100 px-4 py-4">
          <h2 id="comments-heading" className="text-sm font-semibold text-gray-950">
            Comments
          </h2>
          <button
            type="button"
            aria-label="Close comments"
            onClick={onClose}
            className="absolute right-3 rounded-full p-2 text-gray-700 hover:bg-gray-100"
          >
            <X aria-hidden="true" size={19} />
          </button>
        </header>
        <div className="min-h-32 flex-1 space-y-5 overflow-y-auto px-4 py-5">
          {post.comments.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
              No comments yet. Start the conversation.
            </p>
          ) : (
            post.comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <img
                  src={
                    comment.username === 'you'
                      ? 'https://picsum.photos/seed/you-avatar/96/96'
                      : `https://picsum.photos/seed/${encodeURIComponent(comment.username)}/96/96`
                  }
                  alt=""
                  className="size-9 shrink-0 rounded-full object-cover"
                />
                <p className="text-sm leading-5 text-gray-800">
                  <span className="mr-2 font-semibold text-gray-950">{comment.username}</span>
                  {comment.text}
                  <span className="ml-2 text-xs text-gray-400">{comment.timestamp}</span>
                </p>
              </div>
            ))
          )}
        </div>
        <CommentForm
          compact
          onSubmit={(text) => addComment(post.id, 'you', text)}
        />
      </section>
    </div>
  )
}

function CreatePostModal({
  onClose,
  onPublish,
}: {
  onClose: () => void
  onPublish: (post: Pick<SocialPost, 'image' | 'caption' | 'location'>) => void
}) {
  const [imageUrl, setImageUrl] = useState('')
  const [caption, setCaption] = useState('')
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')

  const chooseRandomImage = () => {
    setImageUrl(`https://picsum.photos/seed/${crypto.randomUUID()}/900/1100`)
    setError('')
  }

  const handlePublish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    let image: URL
    try {
      image = new URL(imageUrl)
    } catch {
      setError('Enter a valid image URL or choose a random photo.')
      return
    }
    if (image.protocol !== 'https:') {
      setError('Please use a secure HTTPS image URL.')
      return
    }

    onPublish({ image: image.href, caption, location })
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 px-4 py-6"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-post-heading"
        className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="relative flex items-center justify-center border-b border-gray-100 px-4 py-4">
          <h2 id="create-post-heading" className="text-base font-semibold text-gray-950">
            Create new post
          </h2>
          <button
            type="button"
            aria-label="Close create post"
            onClick={onClose}
            className="absolute right-3 rounded-full p-2 text-gray-700 hover:bg-gray-100"
          >
            <X aria-hidden="true" size={19} />
          </button>
        </header>
        <form onSubmit={handlePublish} className="space-y-4 p-5">
          <button
            type="button"
            onClick={chooseRandomImage}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-100"
          >
            <Plus aria-hidden="true" size={18} />
            Choose a random photo
          </button>
          <label className="block text-sm font-medium text-gray-700">
            Image URL
            <input
              required
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://example.com/photo.jpg"
              className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-normal text-gray-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </label>
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Post preview"
              className="aspect-[4/3] w-full rounded-lg bg-gray-100 object-cover"
            />
          )}
          <label className="block text-sm font-medium text-gray-700">
            Caption <span className="font-normal text-gray-400">(optional)</span>
            <textarea
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              rows={3}
              maxLength={2200}
              placeholder="Write a caption..."
              className="mt-1.5 w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-normal text-gray-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Location <span className="font-normal text-gray-400">(optional)</span>
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              maxLength={120}
              placeholder="Add a location"
              className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-normal text-gray-900 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            />
          </label>
          {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700"
          >
            <Check aria-hidden="true" size={18} />
            Share post
          </button>
        </form>
      </section>
    </div>
  )
}

export default function FeedScreen() {
  const { posts, createPost } = useApp()
  const [selectedStory, setSelectedStory] = useState<SocialStory | null>(null)
  const [commentsPostId, setCommentsPostId] = useState<string | null>(null)
  const [createPostOpen, setCreatePostOpen] = useState(false)
  const [toast, setToast] = useState('')
  const toastTimeout = useRef<number | undefined>(undefined)

  useEffect(
    () => () => {
      if (toastTimeout.current !== undefined) window.clearTimeout(toastTimeout.current)
    },
    [],
  )

  const closeStory = useCallback(() => setSelectedStory(null), [])

  const showToast = (message: string) => {
    setToast(message)
    if (toastTimeout.current !== undefined) window.clearTimeout(toastTimeout.current)
    toastTimeout.current = window.setTimeout(() => setToast(''), 2600)
  }

  const sharePost = async (post: SocialPost) => {
    const url = `${window.location.origin}/#${post.id}`
    try {
      if (navigator.share) {
        await navigator.share({ title: `Post by @${post.username}`, text: post.caption, url })
        showToast('Post shared')
      } else {
        await navigator.clipboard.writeText(url)
        showToast('Post link copied')
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      console.error('Unable to share post.', error)
      showToast('Could not share this post')
    }
  }

  const publishPost = (post: Pick<SocialPost, 'image' | 'caption' | 'location'>) => {
    createPost(post)
    setCreatePostOpen(false)
    showToast('Your post was shared')
  }

  const commentsPost = posts.find((post) => post.id === commentsPostId)

  return (
    <div className="flex flex-1 flex-col pb-20">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white/95 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur">
        <a
          href="#feed"
          aria-label="Socially feed"
          className="font-serif text-[26px] font-bold italic leading-none tracking-tight text-gray-950"
        >
          socially
        </a>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Create post"
            onClick={() => setCreatePostOpen(true)}
            className="rounded-full text-gray-950 transition-transform hover:scale-105"
          >
            <Plus aria-hidden="true" size={26} strokeWidth={1.9} />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => showToast("You're all caught up")}
            className="relative rounded-full text-gray-950"
          >
            <Heart aria-hidden="true" size={25} strokeWidth={1.9} />
            <span className="absolute right-0 top-0 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>
        </div>
      </header>

      <StoriesTray onSelect={setSelectedStory} />

      <main aria-label="Instagram feed" className="flex-1">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onOpenComments={setCommentsPostId}
            onShare={sharePost}
          />
        ))}
      </main>

      {selectedStory && <StoryViewer story={selectedStory} onClose={closeStory} />}
      {commentsPost && (
        <CommentsDrawer post={commentsPost} onClose={() => setCommentsPostId(null)} />
      )}
      {createPostOpen && (
        <CreatePostModal onClose={() => setCreatePostOpen(false)} onPublish={publishPost} />
      )}
      {toast && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-gray-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
