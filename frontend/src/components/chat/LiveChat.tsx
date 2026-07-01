'use client'
import { useEffect, useState, useRef } from 'react'
import { getSocket } from '@/lib/socket'
import type { ChatMessage as ChatMsg } from '@/types'
import { ChatMessage } from './ChatMessage'
import { EmotePicker } from './EmotePicker'
import { useAuthStore } from '@/stores/authStore'
import { useToast } from '@/components/ui/Toast'
import { api } from '@/lib/api'

export function LiveChat({ streamId }: { streamId: string }) {
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [text, setText] = useState('')
  const [viewerCount, setViewerCount] = useState(0)
  const [showEmotes, setShowEmotes] = useState(false)
  const [showUsers, setShowUsers] = useState(false)
  const [users, setUsers] = useState<{id:string,username:string|null}[]>([])
  const endRef = useRef<HTMLDivElement>(null)
  const user = useAuthStore(s => s.user)
  const toast = useToast()

  useEffect(() => {
    const socket = getSocket()
    const join = () => socket.emit('stream:join', { streamId })
    if (socket.connected) join()
    else socket.on('connect', join)

    const onMsg = (m: ChatMsg) => setMessages(prev => [...prev.slice(-300), m])
    const onCount = ({count}:{count:number}) => setViewerCount(count)
    const onDeleted = ({messageId}:{messageId:number}) => setMessages(prev => prev.filter(mm => String(mm.id) !== String(messageId)))
    const onTyping = (d:any) => { /* could show typing indicator */ }

    socket.on('chat:new', onMsg)
    socket.on('stream:viewer_count', onCount)
    socket.on('chat:deleted', onDeleted)
    socket.on('chat:typing', onTyping)

    return () => {
      socket.emit('stream:leave', { streamId })
      socket.off('chat:new', onMsg)
      socket.off('stream:viewer_count', onCount)
      socket.off('chat:deleted', onDeleted)
      socket.off('chat:typing', onTyping)
      socket.off('connect', join)
    }
  }, [streamId])

  useEffect(() => { endRef.current?.scrollIntoView({behavior:'smooth'}) }, [messages])

  const loadUsers = async () => {
    try {
      const base = process.env.NEXT_PUBLIC_REALTIME_URL || 'http://localhost:8088/realtime'
      const r = await fetch(`${base}/stream/${streamId}/presence`)
      const j = await r.json()
      setUsers(j.viewers || [])
    } catch {}
  }

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    const socket = getSocket()
    socket.emit('chat:message', { streamId, message: text }, (res:any) => {
      if (!res?.ok) toast(res?.error || 'Failed to send', 'error')
    })
    setText('')
  }

  const onType = () => {
    const socket = getSocket()
    socket.emit('chat:typing', { streamId })
  }

  return (
    <div className="flex flex-col h-[70vh] lg:h-[calc(100vh-140px)] card">
      <div className="px-3 py-2 border-b border-zinc-800 text-sm text-zinc-400 flex justify-between items-center">
        <span>Live chat</span>
        <button onClick={()=>{ setShowUsers(!showUsers); if(!showUsers) loadUsers() }} className="hover:text-white">
          {viewerCount} viewers
        </button>
      </div>
      <div className="flex flex-1 min-h-0">
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {messages.map(m => <ChatMessage key={String(m.id)} msg={m} />)}
          <div ref={endRef} />
        </div>
        {showUsers && (
          <div className="w-40 border-l border-zinc-800 p-2 text-xs overflow-y-auto">
            <div className="font-semibold mb-1 text-zinc-400">Viewers</div>
            {users.map(u => <div key={u.id} className="truncate py-0.5">{u.username || 'guest'}</div>)}
            {!users.length && <div className="text-zinc-500">—</div>}
          </div>
        )}
      </div>
      <form onSubmit={send} className="p-2 border-t border-zinc-800 relative">
        <div className="flex gap-2">
          <input
            value={text}
            onChange={e=>{ setText(e.target.value); onType() }}
            maxLength={500}
            placeholder={user ? "Send a message" : "Login to chat"}
            disabled={!user}
            className="input flex-1"
          />
          <button type="button" onClick={()=>setShowEmotes(!showEmotes)} className="px-3 bg-zinc-800 rounded hover:bg-zinc-700 text-sm" disabled={!user}>:)</button>
          <button className="btn btn-primary text-sm px-3" disabled={!user}>Chat</button>
        </div>
        {showEmotes && (
          <EmotePicker onPick={(name)=> setText(t => t + (t.endsWith(' ')||t==='' ? '' : ' ') + name + ' ')} onClose={()=>setShowEmotes(false)} />
        )}
      </form>
    </div>
  )
}
