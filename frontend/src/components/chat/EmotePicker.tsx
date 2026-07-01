'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Emote } from '@/types'

export function EmotePicker({ onPick, onClose }: { onPick: (name: string) => void, onClose: () => void }) {
  const { data } = useQuery({
    queryKey: ['emotes'],
    queryFn: async () => (await api.get('/chat/emotes/')).data,
    staleTime: 5*60*1000,
  })
  const emotes: Emote[] = data?.results || data || []
  return (
    <div className="absolute bottom-full mb-2 right-0 w-72 card p-3 shadow-xl z-50">
      <div className="flex justify-between items-center mb-2 text-sm">
        <span className="font-semibold">Emotes</span>
        <button onClick={onClose} className="text-zinc-400 hover:text-white">×</button>
      </div>
      <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto">
        {emotes.map(e => (
          <button key={e.id} onClick={()=>{ onPick(e.name); onClose() }} title={e.name} className="hover:bg-zinc-800 rounded p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={e.image_url} alt={e.name} className="w-7 h-7 object-contain" />
          </button>
        ))}
        {!emotes.length && <div className="text-zinc-500 text-xs col-span-6">No emotes</div>}
      </div>
    </div>
  )
}
