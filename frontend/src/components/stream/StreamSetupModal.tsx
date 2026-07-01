'use client'
import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { api } from '@/lib/api'
import { useToast } from '@/components/ui/Toast'

export function StreamSetupModal({ open, onClose, onCreated }: { open: boolean, onClose: () => void, onCreated: (id: string) => void }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const create = async () => {
    setLoading(true)
    try {
      const res = await api.post('/streams/', { title, description, tags: [] })
      onCreated(res.data.id)
      onClose()
      toast('Stream created – go live in OBS', 'success')
    } catch (e:any) {
      toast('Failed to create stream', 'error')
    } finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Go Live – Stream Setup">
      <div className="space-y-3">
        <div><label className="text-sm text-zinc-400">Title</label><Input value={title} onChange={e=>setTitle(e.target.value)} maxLength={100} required /></div>
        <div><label className="text-sm text-zinc-400">Description</label><textarea value={description} onChange={e=>setDescription(e.target.value)} className="input h-24" maxLength={2000} /></div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={create} disabled={!title || loading}>{loading ? '…' : 'Create & Go Live'}</Button>
        </div>
        <p className="text-xs text-zinc-500">After creating, use your Stream Key in OBS (Dashboard → Stream Key) to start broadcasting via RTMP.</p>
      </div>
    </Modal>
  )
}
