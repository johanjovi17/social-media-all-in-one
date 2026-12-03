export type PostComment = {
  id: string
  username: string
  text: string
  timestamp: string
}

export type SocialPost = {
  id: string
  username: string
  avatar: string
  location: string
  image: string
  caption: string
  likes: number
  isLiked: boolean
  isSaved: boolean
  comments: PostComment[]
}

export type SocialStory = {
  id: string
  username: string
  avatar: string
  image: string
  isOwn?: boolean
}

export type ChatMessage = {
  id: string
  sender: string
  text: string
  timestamp: string
}

export type ChatThread = {
  id: string
  name: string
  avatar: string
  isOnline: boolean
  unreadCount: number
  messages: ChatMessage[]
}

export type SocialVideo = {
  id: string
  title: string
  channel: string
  avatar: string
  thumbnail: string
  views: string
  uploadedAgo: string
  duration: string
  category: string
  isSaved: boolean
}

export const initialPosts: SocialPost[] = [
  {
    id: 'post-1',
    username: 'maya.chen',
    avatar: 'https://picsum.photos/seed/maya-avatar/96/96',
    location: 'Big Sur, California',
    image: 'https://picsum.photos/seed/coastal-morning/900/1100',
    caption: 'A slow morning by the coast. Exactly where I needed to be 🌊',
    likes: 1284,
    isLiked: false,
    isSaved: false,
    comments: [
      { id: 'comment-1', username: 'leo.martin', text: 'This looks unreal!', timestamp: '2h ago' },
      { id: 'comment-2', username: 'sophie.k', text: 'Adding this to our weekend list ✨', timestamp: '1h ago' },
    ],
  },
  {
    id: 'post-2',
    username: 'jordan.lee',
    avatar: 'https://picsum.photos/seed/jordan-avatar/96/96',
    location: 'Brooklyn, New York',
    image: 'https://picsum.photos/seed/brooklyn-coffee/900/1100',
    caption: 'Found my new favorite corner table ☕️',
    likes: 642,
    isLiked: true,
    isSaved: false,
    comments: [
      { id: 'comment-3', username: 'maya.chen', text: 'Need to try this spot!', timestamp: '38m ago' },
    ],
  },
  {
    id: 'post-3',
    username: 'amina.r',
    avatar: 'https://picsum.photos/seed/amina-avatar/96/96',
    location: 'Kyoto, Japan',
    image: 'https://picsum.photos/seed/kyoto-garden/900/1100',
    caption: 'Taking the long way through the garden 🌿',
    likes: 2301,
    isLiked: false,
    isSaved: false,
    comments: [],
  },
  {
    id: 'post-4',
    username: 'theo.w',
    avatar: 'https://picsum.photos/seed/theo-avatar/96/96',
    location: 'Dolomites, Italy',
    image: 'https://picsum.photos/seed/dolomites-hike/900/1100',
    caption: 'Worth every step. The mountains have a way of putting things in perspective.',
    likes: 987,
    isLiked: false,
    isSaved: false,
    comments: [
      { id: 'comment-4', username: 'nina.p', text: 'What a view!', timestamp: '4h ago' },
    ],
  },
  {
    id: 'post-5',
    username: 'nina.patel',
    avatar: 'https://picsum.photos/seed/nina-avatar/96/96',
    location: 'Lisbon, Portugal',
    image: 'https://picsum.photos/seed/lisbon-streets/900/1100',
    caption: 'Sunshine, tiled streets, and nowhere else to be ☀️',
    likes: 1735,
    isLiked: true,
    isSaved: false,
    comments: [
      { id: 'comment-5', username: 'amina.r', text: 'Lisbon looks good on you!', timestamp: '3h ago' },
    ],
  },
  {
    id: 'post-6',
    username: 'leo.martin',
    avatar: 'https://picsum.photos/seed/leo-avatar/96/96',
    location: 'Joshua Tree, California',
    image: 'https://picsum.photos/seed/joshua-tree-sunset/900/1100',
    caption: 'Desert skies doing their thing 🌅',
    likes: 856,
    isLiked: false,
    isSaved: false,
    comments: [],
  },
]

export const initialStories: SocialStory[] = [
  {
    id: 'story-you',
    username: 'Your story',
    avatar: 'https://picsum.photos/seed/you-avatar/96/96',
    image: 'https://picsum.photos/seed/your-story/900/1600',
    isOwn: true,
  },
  {
    id: 'story-maya',
    username: 'maya.chen',
    avatar: 'https://picsum.photos/seed/maya-avatar/96/96',
    image: 'https://picsum.photos/seed/maya-story/900/1600',
  },
  {
    id: 'story-jordan',
    username: 'jordan.lee',
    avatar: 'https://picsum.photos/seed/jordan-avatar/96/96',
    image: 'https://picsum.photos/seed/jordan-story/900/1600',
  },
  {
    id: 'story-amina',
    username: 'amina.r',
    avatar: 'https://picsum.photos/seed/amina-avatar/96/96',
    image: 'https://picsum.photos/seed/amina-story/900/1600',
  },
  {
    id: 'story-theo',
    username: 'theo.w',
    avatar: 'https://picsum.photos/seed/theo-avatar/96/96',
    image: 'https://picsum.photos/seed/theo-story/900/1600',
  },
  {
    id: 'story-nina',
    username: 'nina.patel',
    avatar: 'https://picsum.photos/seed/nina-avatar/96/96',
    image: 'https://picsum.photos/seed/nina-story/900/1600',
  },
  {
    id: 'story-leo',
    username: 'leo.martin',
    avatar: 'https://picsum.photos/seed/leo-avatar/96/96',
    image: 'https://picsum.photos/seed/leo-story/900/1600',
  },
]

export const initialChats: ChatThread[] = [
  {
    id: 'chat-1',
    name: 'Maya Chen',
    avatar: 'https://picsum.photos/seed/maya-avatar/96/96',
    isOnline: true,
    unreadCount: 2,
    messages: [
      { id: 'message-1', sender: 'Maya Chen', text: 'Are we still on for Saturday?', timestamp: '10:24 AM' },
      { id: 'message-2', sender: 'me', text: 'Absolutely! I’ll bring coffee ☕️', timestamp: '10:26 AM' },
      { id: 'message-3', sender: 'Maya Chen', text: 'Perfect, see you then!', timestamp: '10:28 AM' },
    ],
  },
  {
    id: 'chat-2',
    name: 'Jordan Lee',
    avatar: 'https://picsum.photos/seed/jordan-avatar/96/96',
    isOnline: false,
    unreadCount: 0,
    messages: [
      { id: 'message-4', sender: 'me', text: 'Sent you the photos from yesterday', timestamp: 'Yesterday' },
      { id: 'message-5', sender: 'Jordan Lee', text: 'These came out so good!', timestamp: 'Yesterday' },
    ],
  },
  {
    id: 'chat-3',
    name: 'Amina Rahman',
    avatar: 'https://picsum.photos/seed/amina-avatar/96/96',
    isOnline: true,
    unreadCount: 1,
    messages: [
      { id: 'message-6', sender: 'Amina Rahman', text: 'You have to try the little tea shop near the river', timestamp: '9:51 AM' },
    ],
  },
  {
    id: 'chat-4',
    name: 'Theo Williams',
    avatar: 'https://picsum.photos/seed/theo-avatar/96/96',
    isOnline: false,
    unreadCount: 0,
    messages: [
      { id: 'message-7', sender: 'me', text: 'That trail was incredible', timestamp: 'Monday' },
      { id: 'message-8', sender: 'Theo Williams', text: 'Already planning the next one', timestamp: 'Monday' },
    ],
  },
  {
    id: 'chat-5',
    name: 'Nina Patel',
    avatar: 'https://picsum.photos/seed/nina-avatar/96/96',
    isOnline: true,
    unreadCount: 3,
    messages: [
      { id: 'message-9', sender: 'Nina Patel', text: 'I found a place for brunch!', timestamp: '8:42 AM' },
      { id: 'message-10', sender: 'Nina Patel', text: 'Sent you the link', timestamp: '8:43 AM' },
    ],
  },
]

export const initialVideos: SocialVideo[] = [
  {
    id: 'video-1',
    title: 'The songs that made this year unforgettable',
    channel: 'Daybreak Sounds',
    avatar: 'https://picsum.photos/seed/daybreak-avatar/96/96',
    thumbnail: 'https://picsum.photos/seed/music-video/800/450',
    views: '120K views',
    uploadedAgo: '2 days ago',
    duration: '12:45',
    category: 'Music',
    isSaved: false,
  },
  {
    id: 'video-2',
    title: 'I built my dream desk setup from scratch',
    channel: 'The Modern Desk',
    avatar: 'https://picsum.photos/seed/modern-desk-avatar/96/96',
    thumbnail: 'https://picsum.photos/seed/tech-video/800/450',
    views: '1.2M views',
    uploadedAgo: '1 week ago',
    duration: '15:06',
    category: 'Tech',
    isSaved: true,
  },
  {
    id: 'video-3',
    title: 'I played this cozy game for 24 hours straight',
    channel: 'Pixel Picnic',
    avatar: 'https://picsum.photos/seed/pixel-picnic-avatar/96/96',
    thumbnail: 'https://picsum.photos/seed/gaming-video/800/450',
    views: '86K views',
    uploadedAgo: '5 days ago',
    duration: '08:32',
    category: 'Gaming',
    isSaved: false,
  },
  {
    id: 'video-4',
    title: 'A week in my life: slow mornings & city walks',
    channel: 'Maya in Motion',
    avatar: 'https://picsum.photos/seed/maya-motion-avatar/96/96',
    thumbnail: 'https://picsum.photos/seed/vlog-video/800/450',
    views: '412K views',
    uploadedAgo: '3 weeks ago',
    duration: '21:14',
    category: 'Vlogs',
    isSaved: false,
  },
  {
    id: 'video-5',
    title: 'Designing a tiny home that feels twice as big',
    channel: 'Studio Sunday',
    avatar: 'https://picsum.photos/seed/studio-sunday-avatar/96/96',
    thumbnail: 'https://picsum.photos/seed/design-video/800/450',
    views: '97K views',
    uploadedAgo: '4 days ago',
    duration: '18:03',
    category: 'Design',
    isSaved: false,
  },
  {
    id: 'video-6',
    title: 'The tiny tech that made a huge difference',
    channel: 'Made Simple',
    avatar: 'https://picsum.photos/seed/made-simple-avatar/96/96',
    thumbnail: 'https://picsum.photos/seed/gadgets-video/800/450',
    views: '530K views',
    uploadedAgo: '2 weeks ago',
    duration: '10:27',
    category: 'Tech',
    isSaved: true,
  },
]
