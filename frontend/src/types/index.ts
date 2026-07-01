export interface User {
  id: string
  username: string
  email: string
  display_name?: string | null
  avatar_url?: string | null
  bio?: string | null
  is_streamer: boolean
  followers_count?: number
  following_count?: number
  created_at: string
}

export interface Stream {
  id: string
  title: string
  description?: string | null
  streamer: string
  streamer_username: string
  category?: number | { id:number, name:string, slug:string } | null
  category_name?: string | null
  tags: string[]
  thumbnail_url?: string | null
  is_live: boolean
  started_at?: string | null
  viewer_count?: number
  peak_viewers?: number
  hls_playlist_url?: string
  rtmp_url?: string
  stream_key?: string
}

export interface Category {
  id: number
  name: string
  slug: string
  description?: string | null
  image_url?: string | null
  live_streams_count?: number
}

export interface Vod {
  id: string
  title: string
  description?: string | null
  streamer: string
  streamer_username: string
  category_name?: string | null
  video_url: string
  thumbnail_url?: string | null
  duration_seconds: number
  view_count: number
  created_at: string
  is_public: boolean
}

export interface ChatMessage {
  id: number | string
  userId?: string | null
  username: string
  message: string
  badges?: string[]
  emotes: EmoteOccurrence[]
  timestamp: string
  message_type?: string
}

export interface EmoteOccurrence {
  name: string
  start: number
  end: number
  url: string
}

export interface Emote {
  id: number
  name: string
  image_url: string
  is_global: boolean
}

export interface Notification {
  id: string
  type: string
  title: string
  body?: string | null
  is_read: boolean
  related_id?: string | null
  created_at: string
  from_user?: string | null
}
