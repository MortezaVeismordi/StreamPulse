'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'

export default function StreamKeyPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['stream-key'],
    queryFn: async () => (await api.get('/streams/stream-key/')).data
  })
  const reset = useMutation({
    mutationFn: async () => (await api.post('/streams/stream-key/', {})).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['stream-key'] })
  })

  return (
    <>
      <Header />
      <div className="max-w-2xl mx-auto p-6 space-y-4">
        <h1 className="text-2xl font-bold">Stream Key & RTMP</h1>
        <div className="card p-4 space-y-3">
          <div>
            <label className="text-sm text-zinc-400">RTMP URL</label>
            <input readOnly value="rtmp://localhost:1935/live" className="input font-mono" />
          </div>
          <div>
            <label className="text-sm text-zinc-400">Stream Key</label>
            <div className="flex gap-2">
              <input readOnly type="password" value={data?.stream_key || ''} className="input font-mono flex-1" />
              <Button onClick={()=>navigator.clipboard.writeText(data?.stream_key || '')} variant="secondary">Copy</Button>
              <Button onClick={()=>reset.mutate()} disabled={reset.isPending} variant="ghost">
                {reset.isPending ? '…' : 'Reset'}
              </Button>
            </div>
            <p className="text-xs text-zinc-500 mt-2">Use this in OBS: Settings → Stream → Server = RTMP URL, Stream Key = above</p>
          </div>
          {isLoading && <p className="text-zinc-500">Loading…</p>}
        </div>
      </div>
    </>
  )
}
