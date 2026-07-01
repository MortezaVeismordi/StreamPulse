'use client'
import type { ChatMessage as ChatMsg } from '@/types'

export function ChatMessage({ msg }: { msg: ChatMsg }) {
  // Render message with emotes
  const parts: React.ReactNode[] = []
  let last = 0
  const emotes = [...(msg.emotes || [])].sort((a,b)=>a.start-b.start)
  for (const e of emotes) {
    if (e.start > last) parts.push(msg.message.slice(last, e.start))
    parts.push(
      // eslint-disable-next-line @next/next/no-img-element
      <img key={`${e.start}-${e.name}`} src={e.url} alt={e.name} title={e.name} className="inline h-6 mx-0.5 align-middle" />
    )
    last = e.end
  }
  if (last < msg.message.length) parts.push(msg.message.slice(last))

  return (
    <div className="text-[13px] leading-relaxed break-words">
      <span className="font-semibold text-violet-300">{msg.username}</span>
      <span className="text-zinc-500">: </span>
      <span className="text-zinc-200">{parts.length ? parts : msg.message}</span>
    </div>
  )
}
