'use client'
import { useState } from 'react'
import { api } from '@/lib/api'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

export function ModerationPanel({ streamId }: { streamId: string }) {
  const [target, setTarget] = useState('')
  const [reason, setReason] = useState('')
  const [duration, setDuration] = useState(600)
  const toast = useToast()

  const act = async (action: 'timeout' | 'ban') => {
    if (!target) return
    try {
      await api.post(`/moderation/${action}/`, {
        target_username: target,
        reason,
        duration_seconds: action === 'timeout' ? duration : undefined,
        stream_id: streamId
      })
      toast(`${action} applied to ${target}`, 'success')
      setTarget(''); setReason('')
    } catch (e:any) {
      toast(e?.response?.data?.error?.message || 'Failed', 'error')
    }
  }

  return (
    <div className="card p-3 text-sm space-y-2">
      <div className="font-semibold">Moderation</div>
      <Input placeholder="username" value={target} onChange={e=>setTarget(e.target.value)} />
      <Input placeholder="reason (optional)" value={reason} onChange={e=>setReason(e.target.value)} />
      <div className="flex items-center gap-2">
        <Input type="number" value={duration} onChange={e=>setDuration(parseInt(e.target.value)||600)} className="w-24" />
        <span className="text-zinc-400 text-xs">sec timeout</span>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={()=>act('timeout')} className="text-sm py-1">Timeout</Button>
        <Button variant="danger" onClick={()=>act('ban')} className="text-sm py-1">Ban</Button>
      </div>
    </div>
  )
}
