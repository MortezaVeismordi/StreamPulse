export interface AuthUser {
  user_id: string
  username: string
  email?: string
  is_streamer?: boolean
}

export interface ChatMessageIn {
  streamId: string
  message: string
}

export interface ChatMessageOut {
  id: number | string
  userId: string | null
  username: string
  message: string
  badges: string[]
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
  name: string
  image_url: string
  is_global: boolean
}

export interface StreamJoinPayload {
  streamId: string
}

export interface DjangoEvent {
  type: 'chat:deleted' | 'chat:cleared' | 'user:timeout' | 'user:banned' | 'stream:ended' | 'stream:go_live'
  streamId?: string
  userId?: string
  payload: any
}
